import type { ReactNode } from 'react';
import { Image, PositionedLayer, ZStack } from '../primitives';
import { metrics, type MetricToken, type RadiusToken } from '../tokens';
import { spring } from '../motion';
import { artFrame } from '../../logic/illustratedMap';
import type { ArtCamera } from '../../models/IllustratedMap';

export interface IllustratedMapViewProps {
  camera: ArtCamera;
  width: MetricToken;
  height: MetricToken;
  cornerRadius?: RadiusToken;
  /**
   * Drawn on the painting and moving with it, bottom to top: routes, fog, rings. Each fills the art (an SVG with the
   * art's viewBox) and gets its own layer, so pass them as a keyed array, not a fragment.
   */
  artLayers?: ReactNode[];
  /** Pins on the painting, each a `Positioned` at `artFraction(point)`. They move with the map but don't scale. */
  annotations?: ReactNode;
  /** Floats over the map and stays put: cards, chips. Laid out in a bottom-aligned layer. */
  children?: ReactNode;
}

/**
 * EXPLORATION: the hand-painted campus map from Figma "MAP VIEW", framed by a camera. Changing the camera springs the
 * painting to its new place, pins and route with it.
 * Swift: `ZStack(alignment: .bottom) { GeometryReader { Image("campusIllustration").resizable().frame(…).offset(…) }
 * .clipShape(RoundedRectangle(cornerRadius:)); card }`, animated with `withAnimation(.spring(…))`.
 * NATIVE: pinch and pan come from a `MagnifyGesture` and `DragGesture` on the image — see NATIVE_TODO.md.
 */
export function IllustratedMapView({ camera, width, height, cornerRadius = 'xl', artLayers = [], annotations, children }: IllustratedMapViewProps) {
  const frame = artFrame(camera, { width: metrics[width], height: metrics[height] });
  return (
    <ZStack frame={{ width, height }} cornerRadius={cornerRadius} clipped alignment="bottom" background="paper">
      <ZStack alignment="topLeading" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <ZStack
          alignment="topLeading"
          initial={false}
          animate={{ x: frame.x, y: frame.y, width: frame.width, height: frame.height }}
          transition={spring('smooth')}
          allowsHitTesting={false}
        >
          <Image name="campusIllustration" resizable contentMode="stretch" />
          {artLayers}
          <PositionedLayer>{annotations}</PositionedLayer>
        </ZStack>
      </ZStack>
      {children}
    </ZStack>
  );
}
