import type { ReactNode } from 'react';
import { metrics, type MetricToken } from '../tokens';

interface PositionedProps {
  /** Point as fractions (0…1) of the parent's width and height. */
  x: number;
  y: number;
  /**
   * Height of the child's anchor element (a dot, a ring) at its top. The child is centered
   * horizontally on the point and raised by half this height, so the anchor, not the label
   * under it, sits on the point. Leave it out to center the whole child on the point, like `.position`.
   */
  anchorHeight?: MetricToken;
  children: ReactNode;
}

/**
 * SwiftUI: inside `.overlay { GeometryReader { geo in … } }`, a child placed with
 * `.position(x: geo.size.width * x, y: geo.size.height * y)`.
 * Pair with `PositionedLayer`, which fills the parent and passes touches through.
 */
export function Positioned({ x, y, anchorHeight, children }: PositionedProps) {
  return (
    <div
      style={{
        position: 'absolute',
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        transform: anchorHeight ? `translate(-50%, -${metrics[anchorHeight] / 2}px)` : 'translate(-50%, -50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none',
      }}
    >
      {children}
    </div>
  );
}

/** SwiftUI `GeometryReader` used as an overlay: fills its parent, takes no touches itself. */
export function PositionedLayer({ children }: { children: ReactNode }) {
  return <div style={{ position: 'relative', flex: '1 1 auto', alignSelf: 'stretch', pointerEvents: 'none' }}>{children}</div>;
}
