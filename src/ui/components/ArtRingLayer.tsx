import { colorVar } from '../theme';
import { strokeWidths, type ColorToken } from '../tokens';
import { ILLUSTRATION_SIZE } from '../../logic/illustratedMap';
import type { ArtCircle } from '../../models/IllustratedMap';

/** The ring's wash, light enough that the painting reads through it. */
const WASH_OPACITY = 0.22;

export interface ArtRingLayerProps {
  ring: ArtCircle;
  tint: ColorToken;
}

/**
 * EXPLORATION: a circle of ground on the illustrated map, e.g. how close counts as "at" a quest spot. A light wash
 * with a hand-dashed edge, in the map's art overlay so it scales with the ground.
 * Swift: `MapCircle(center:radius:).foregroundStyle(tint.opacity(…)).stroke(tint, style: StrokeStyle(dash:))`.
 */
export function ArtRingLayer({ ring, tint }: ArtRingLayerProps) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${ILLUSTRATION_SIZE.width} ${ILLUSTRATION_SIZE.height}`}
      preserveAspectRatio="none"
      style={{ width: '100%', height: '100%', overflow: 'visible' }}
    >
      <circle cx={ring.center.x} cy={ring.center.y} r={ring.radius} fill={colorVar(tint)} opacity={WASH_OPACITY} />
      <circle
        cx={ring.center.x}
        cy={ring.center.y}
        r={ring.radius}
        fill="none"
        stroke={colorVar(tint)}
        strokeWidth={strokeWidths.emphasis}
        strokeDasharray="5 5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
