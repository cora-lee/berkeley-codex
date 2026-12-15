import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { animate, useMotionValue, type MotionValue } from 'framer-motion';
import { useGesture } from '@use-gesture/react';
import type { MapCamera, MapPoint } from '../../models/CampusMap';
import { spring } from '../motion';
import { clampCamera, panned } from '../../logic/campusMap';

/** Swift: `Annotation(coordinate:anchor:) { content }` inside `Map { }`. */
export interface MapAnnotation {
  id: string;
  position: MapPoint;
  /** Which point of the content sits on the coordinate. */
  anchor: 'bottom' | 'center';
  /** `max` draws above every default annotation whatever its depth, like MapKit's `zPriority = .max`. */
  zPriority?: MapAnnotationZPriority;
  content: ReactNode;
}

export type MapAnnotationZPriority = 'default' | 'max';

export interface MapCameraValues {
  centerX: MotionValue<number>;
  centerY: MotionValue<number>;
  distance: MotionValue<number>;
  heading: MotionValue<number>;
  pitch: MotionValue<number>;
}

interface MapCameraOptions {
  camera: MapCamera;
  /** When true the camera springs to `camera`; otherwise it jumps (gesture updates). */
  isCameraAnimated: boolean;
  containerRef: RefObject<HTMLDivElement>;
  /** The element whose first child is the drawing surface; taps on it count as background taps. */
  canvasHostRef: RefObject<HTMLDivElement>;
  onCameraChange: (camera: MapCamera) => void;
  onBackgroundTap: () => void;
  /**
   * How a drag of (dx, dy) points moves the camera. Defaults to `panned`, which assumes the ground is drawn to scale;
   * the painted map isn't (its painting is stretched north–south), so it supplies its own to keep the ground under the finger.
   */
  panBy?: (camera: MapCamera, dx: number, dy: number, metersPerPoint: number) => MapCamera;
}

/**
 * Camera motion and map gestures shared by every map renderer.
 * NATIVE: MapKit's `Map` owns its camera and gestures; this whole hook disappears — see NATIVE_TODO.md.
 */
export function useMapCamera({ camera, isCameraAnimated, containerRef, canvasHostRef, onCameraChange, onBackgroundTap, panBy = panned }: MapCameraOptions) {
  // Renderers write the current scale here every frame, so drags move the ground under the finger.
  const metersPerPointRef = useRef(1);

  // Camera fields as motion values, so programmatic changes spring and gestures stay direct.
  const centerX = useMotionValue(camera.center.x);
  const centerY = useMotionValue(camera.center.y);
  const distance = useMotionValue(camera.distance);
  const heading = useMotionValue(camera.heading);
  const pitch = useMotionValue(camera.pitch);

  useEffect(() => {
    const targets: [MotionValue<number>, number][] = [
      [centerX, camera.center.x],
      [centerY, camera.center.y],
      [distance, camera.distance],
      [heading, nearestAngle(heading.get(), camera.heading)],
      [pitch, camera.pitch],
    ];
    if (!isCameraAnimated) {
      targets.forEach(([value, target]) => value.jump(target));
      return;
    }
    const controls = targets.map(([value, target]) => animate(value, target, spring('smooth')));
    return () => controls.forEach((c) => c.stop());
  }, [camera, isCameraAnimated, centerX, centerY, distance, heading, pitch]);

  const current = (): MapCamera => ({
    center: { x: centerX.get(), y: centerY.get() },
    distance: distance.get(),
    heading: heading.get(),
    pitch: pitch.get(),
  });

  useGesture(
    {
      onDrag: ({ delta: [dx, dy], pinching, tap, event, last, shiftKey }) => {
        if (tap) {
          if (event.target === canvasHostRef.current?.firstChild) onBackgroundTap();
          return;
        }
        if (pinching || last) return;
        // Shift-drag on desktop stands in for the two-finger rotate / tilt of the native map.
        if (shiftKey) {
          onCameraChange(clampCamera({ ...current(), heading: heading.get() - dx * 0.4, pitch: pitch.get() + dy * 0.25 }));
          return;
        }
        onCameraChange(panBy(current(), dx, dy, metersPerPointRef.current));
      },
      // Two-finger pinch on a phone, trackpad pinch on a Mac (Safari gesture events, or ctrl + wheel elsewhere).
      // `movement` is [scale since the pinch began, degrees turned] on every device, unlike `da`, whose first value
      // is a finger distance in pixels on touch but a scale factor on trackpads.
      onPinch: ({ movement: [scale, turned], first, memo }) => {
        const start = first || !memo ? current() : (memo as MapCamera);
        onCameraChange(
          clampCamera({
            ...current(),
            distance: start.distance / Math.max(scale, 0.01),
            heading: start.heading - turned,
          }),
        );
        return start;
      },
      // Mouse wheel / two-finger scroll zooms. A trackpad pinch also arrives as ctrl + wheel; `onPinch` owns that.
      onWheel: ({ delta: [, dy], ctrlKey }) => {
        if (ctrlKey) return;
        onCameraChange(clampCamera({ ...current(), distance: distance.get() * Math.exp(dy * 0.0015) }));
      },
    },
    {
      target: containerRef,
      eventOptions: { passive: false },
      // No pointer capture, so a tap on an annotation still lands on the annotation.
      drag: { filterTaps: true, pointer: { touch: true, capture: false } },
      wheel: { preventDefault: true },
      pinch: { preventDefault: true },
    },
  );

  const values: MapCameraValues = { centerX, centerY, distance, heading, pitch };
  return { values, metersPerPointRef };
}

/**
 * Moves an annotation's view to its projected screen point. `depth` is 0 (near) … 1 (far); nearer annotations draw on top.
 * Swift: MapKit lays out annotations itself.
 */
export function placeAnnotation(
  node: HTMLDivElement,
  x: number,
  y: number,
  anchor: MapAnnotation['anchor'],
  isVisible: boolean,
  depth: number,
  zPriority: MapAnnotationZPriority = 'default',
) {
  node.style.visibility = isVisible ? 'visible' : 'hidden';
  node.style.transform = `translate(${x}px, ${y}px) translate(-50%, ${anchor === 'bottom' ? '-100%' : '-50%'})`;
  node.style.zIndex = String(Math.round((1 - depth) * 100000) + (zPriority === 'max' ? 200000 : 0));
}

/** Keeps heading animations on the short way round. */
function nearestAngle(from: number, to: number): number {
  const delta = ((((to - from) % 360) + 540) % 360) - 180;
  return from + delta;
}
