import { VStack, ZStack } from '../primitives';
import { RaisedSurface } from './RaisedSurface';

export interface MapZoomControlProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
}

/** Stacked + / − capsule. Figma: "Zoom". Swift: a `VStack` of two `Button`s in `.raisedSurface`. */
export function MapZoomControl({ onZoomIn, onZoomOut }: MapZoomControlProps) {
  return (
    <RaisedSurface cornerRadius="m" frame={{ width: 'zoomControlWidth', height: 'zoomControlHeight' }}>
      <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} onTap={onZoomIn} accessibilityLabel="Zoom in">
          <Bar orientation="horizontal" />
          <Bar orientation="vertical" />
        </ZStack>
        <VStack frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'xs' }}>
          <VStack frame={{ maxWidth: 'infinity', height: 'zoomGlyphStroke' }} background="primary" />
        </VStack>
        <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} onTap={onZoomOut} accessibilityLabel="Zoom out">
          <Bar orientation="horizontal" />
        </ZStack>
      </VStack>
    </RaisedSurface>
  );
}

/** One stroke of the plus / minus glyph. Swift: `Rectangle().frame(width:height:)`. */
function Bar({ orientation }: { orientation: 'horizontal' | 'vertical' }) {
  return orientation === 'horizontal' ? (
    <VStack frame={{ width: 'zoomGlyph', height: 'zoomGlyphStroke' }} background="primary" />
  ) : (
    <VStack frame={{ width: 'zoomGlyphStroke', height: 'zoomGlyph' }} background="primary" />
  );
}
