import { useId } from 'react';
import { colorVar } from '../theme';
import { strokeWidths } from '../tokens';
import { ILLUSTRATION_SIZE } from '../../logic/illustratedMap';
import type { ArtCircle } from '../../models/IllustratedMap';

/** Fog is paper laid over the painting; this much of the map still shows through it. */
const FOG_OPACITY = 0.9;
/** How much the fog thins inside the hint ring. */
const HINT_THINNING = 0.45;

export interface QuestFogLayerProps {
  /** Ground you've been to: the painting shows through, with a soft edge. */
  clearings: ArtCircle[];
  /** Where the next spot is, roughly: thinner fog inside a dashed ring. Null once every spot is found. */
  hint: ArtCircle | null;
}

/**
 * EXPLORATION: "treasure map". The quest's ground stays under paper until you walk it; only a ring says roughly where
 * to look next. Sits in the map's art overlay, so clearings stay on their ground as the map moves.
 * Swift: `Rectangle().fill(.paper).mask { Rectangle().overlay { ForEach(clearings) { Circle().blur(…).blendMode(.destinationOut) } } }`.
 */
export function QuestFogLayer({ clearings, hint }: QuestFogLayerProps) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${ILLUSTRATION_SIZE.width} ${ILLUSTRATION_SIZE.height}`}
      preserveAspectRatio="none"
      style={{ width: '100%', height: '100%', overflow: 'visible' }}
    >
      <defs>
        {/* Mask luminance, not colour: black cuts the fog away, transparent leaves it. */}
        <radialGradient id={`${id}-hole`}>
          <stop offset="0.55" stopColor="black" stopOpacity={1} />
          <stop offset="1" stopColor="black" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-thin`}>
          <stop offset="0.75" stopColor="black" stopOpacity={HINT_THINNING} />
          <stop offset="1" stopColor="black" stopOpacity={0} />
        </radialGradient>
        <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={ILLUSTRATION_SIZE.width} height={ILLUSTRATION_SIZE.height}>
          <rect width={ILLUSTRATION_SIZE.width} height={ILLUSTRATION_SIZE.height} fill="white" />
          {hint && <circle cx={hint.center.x} cy={hint.center.y} r={hint.radius} fill={`url(#${id}-thin)`} />}
          {clearings.map((c, i) => (
            <circle key={i} cx={c.center.x} cy={c.center.y} r={c.radius} fill={`url(#${id}-hole)`} />
          ))}
        </mask>
      </defs>
      <rect
        width={ILLUSTRATION_SIZE.width}
        height={ILLUSTRATION_SIZE.height}
        fill={colorVar('paper')}
        opacity={FOG_OPACITY}
        mask={`url(#${id}-mask)`}
      />
      {hint && (
        <circle
          cx={hint.center.x}
          cy={hint.center.y}
          r={hint.radius}
          fill="none"
          stroke={colorVar('ink')}
          strokeWidth={strokeWidths.emphasis}
          strokeDasharray="6 6"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}
