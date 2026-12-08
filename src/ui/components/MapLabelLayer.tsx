import type { MutableRefObject } from 'react';
import { animate } from 'framer-motion';
import type { CampusLabel } from '../../models/CampusMap';
import { visibleLabelIds, type LabelPlacement, type ScreenRect } from '../../logic/campusLabels';
import { spring } from '../motion';
import { MapBuildingLabel, type MapLabelBackdrop } from './MapBuildingLabel';

export interface MapLabelLayerProps {
  labels: CampusLabel[];
  backdrop: MapLabelBackdrop;
  /** Filled with each label's view so the renderer can move it every frame. */
  nodesRef: MutableRefObject<Map<string, HTMLDivElement>>;
}

/**
 * Building names over a map renderer, beneath the pins. They ignore touches so the map still pans under them.
 * Swift: MapKit draws its own labels; a custom map draws these in its `Canvas` or as non-interactive annotations.
 */
export function MapLabelLayer({ labels, backdrop, nodesRef }: MapLabelLayerProps) {
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
      {labels.map((label) => (
        <div
          key={`${label.id}-${backdrop}`}
          ref={(node) => {
            if (node) nodesRef.current.set(label.id, node);
            else nodesRef.current.delete(label.id);
          }}
          style={{ position: 'absolute', left: 0, top: 0, opacity: 0, willChange: 'transform, opacity' }}
        >
          <MapBuildingLabel text={label.text} backdrop={backdrop} />
        </div>
      ))}
    </div>
  );
}

/**
 * Bands of the map covered by floating controls, in points. Names are kept out of them.
 * Swift: the map's `.safeAreaPadding` / content margins.
 */
export interface MapLabelInsets {
  top: number;
  bottom: number;
}

export const NO_LABEL_INSETS: MapLabelInsets = { top: 0, bottom: 0 };

/**
 * Where a label lands this frame, or null when it is behind the camera. `scale` is how much bigger than at the map's
 * center things look at the label's depth (perspective views only).
 */
export type LabelProjector = (label: CampusLabel) => { x: number; y: number; scale?: number } | null;

interface LabelNodeState {
  width: number;
  height: number;
  x: number;
  y: number;
  isShown: boolean;
}

const nodeStates = new WeakMap<HTMLDivElement, LabelNodeState>();

/**
 * Projects every label, runs collision against the pins, then moves and fades the label views.
 * Writes to a view only when something about it changed, so an idle map costs nothing.
 */
export function updateMapLabels(options: {
  labels: CampusLabel[];
  nodes: Map<string, HTMLDivElement>;
  project: LabelProjector;
  obstacles: ScreenRect[];
  width: number;
  height: number;
  insets: MapLabelInsets;
  metersPerPoint: number;
}) {
  const { labels, nodes, project, obstacles, width, height, insets, metersPerPoint } = options;
  const placements: LabelPlacement[] = [];
  const points = new Map<string, { x: number; y: number }>();
  for (const label of labels) {
    const node = nodes.get(label.id);
    if (!node) continue;
    let state = nodeStates.get(node);
    if (!state || state.width === 0) {
      state = { width: node.offsetWidth, height: node.offsetHeight, x: Number.NaN, y: Number.NaN, isShown: false };
      nodeStates.set(node, state);
    }
    const point = project(label);
    if (!point) continue;
    points.set(label.id, point);
    placements.push({
      id: label.id,
      x: point.x,
      y: point.y,
      width: state.width,
      height: state.height,
      footprintPoints: (label.footprintSize * (point.scale ?? 1)) / metersPerPoint,
    });
  }

  const visible = visibleLabelIds(placements, obstacles, { minX: 0, minY: insets.top, maxX: width, maxY: height - insets.bottom });

  for (const label of labels) {
    const node = nodes.get(label.id);
    const state = node ? nodeStates.get(node) : undefined;
    if (!node || !state) continue;
    const shows = visible.has(label.id);
    const point = points.get(label.id);
    // Keep moving labels that are showing or fading out; parked ones stay put.
    if (point && (shows || state.isShown) && (point.x !== state.x || point.y !== state.y)) {
      state.x = point.x;
      state.y = point.y;
      node.style.transform = `translate(${point.x}px, ${point.y}px) translate(-50%, -50%)`;
    }
    if (shows !== state.isShown) {
      state.isShown = shows;
      animate(node, { opacity: shows ? 1 : 0 }, { ...spring('snappy') });
    }
  }
}

/** The screen rectangle an annotation view covers, so labels can stay clear of it. */
export function annotationRect(node: HTMLDivElement, x: number, y: number, anchor: 'bottom' | 'center'): ScreenRect {
  const w = node.offsetWidth;
  const h = node.offsetHeight;
  const top = anchor === 'bottom' ? y - h : y - h / 2;
  return { minX: x - w / 2, maxX: x + w / 2, minY: top, maxY: top + h };
}
