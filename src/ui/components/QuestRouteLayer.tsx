import { colorVar } from '../theme';
import { strokeWidths, type ColorToken } from '../tokens';
import { drawnRoutePath } from '../drawnRoute';
import { ILLUSTRATION_SIZE } from '../../logic/illustratedMap';
import type { ArtPoint } from '../../models/IllustratedMap';

/**
 * How a route is drawn.
 * - `ink`: Figma ink on paper. Walked in a solid ink line; ahead in ink dots, like footsteps still to take.
 * - `stitch`: sewn in the quest's badge colour. Walked in a satin line with a thread down it; ahead in a running stitch.
 * - `faint`: one of several routes shown at once, in its badge colour, quiet so they don't tangle.
 */
export type QuestRouteStyle = 'ink' | 'stitch' | 'faint';

export interface QuestRouteLayerProps {
  walked: ArtPoint[];
  ahead: ArtPoint[];
  style: QuestRouteStyle;
  /** The quest's badge colour, for `stitch` and `faint`. */
  tint: ColorToken;
  /** Varies which way the legs bend, so quests don't meander alike. */
  seed: number;
}

/** A line whose width stays in screen points however far the map is zoomed. */
function Line({ d, color, width, dash, opacity = 1 }: { d: string; color: ColorToken; width: number; dash?: string; opacity?: number }) {
  return (
    <path
      d={d}
      fill="none"
      stroke={colorVar(color)}
      strokeWidth={width}
      strokeDasharray={dash}
      strokeLinecap="round"
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
      opacity={opacity}
    />
  );
}

/**
 * EXPLORATION: a quest's route on the illustrated map, drawn by hand between its spots. Sits in the map's art
 * overlay, so it moves and scales with the painting while its line keeps its width.
 * Swift: `DrawnRoute(points:).stroke(style: StrokeStyle(lineWidth:, lineCap: .round, dash:))` in the map's overlay.
 */
export function QuestRouteLayer({ walked, ahead, style, tint, seed }: QuestRouteLayerProps) {
  const walkedPath = drawnRoutePath(walked, seed);
  const aheadPath = drawnRoutePath(ahead, seed + Math.max(0, walked.length - 1));
  const halo = strokeWidths.heavy * 2.4;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${ILLUSTRATION_SIZE.width} ${ILLUSTRATION_SIZE.height}`}
      preserveAspectRatio="none"
      style={{ width: '100%', height: '100%', overflow: 'visible' }}
    >
      {style === 'ink' && (
        <>
          {/* A paper edge under the ink, so the line reads over painted lawns and roofs alike. */}
          <Line d={walkedPath} color="paper" width={halo} opacity={0.85} />
          <Line d={aheadPath} color="paper" width={halo} opacity={0.85} />
          <Line d={walkedPath} color="ink" width={strokeWidths.heavy} />
          <Line d={aheadPath} color="ink" width={strokeWidths.heavy} dash="0.1 7" />
        </>
      )}
      {style === 'stitch' && (
        <>
          <Line d={walkedPath} color="badgeField" width={halo + 1} opacity={0.9} />
          <Line d={aheadPath} color="badgeField" width={halo} opacity={0.75} />
          <Line d={walkedPath} color={tint} width={strokeWidths.heavy * 1.6} />
          <Line d={walkedPath} color="badgeThread" width={strokeWidths.hairline} dash="5 4" />
          <Line d={aheadPath} color={tint} width={strokeWidths.heavy} dash="8 6" />
        </>
      )}
      {style === 'faint' && (
        <>
          <Line d={aheadPath} color="badgeField" width={halo} opacity={0.6} />
          <Line d={aheadPath} color={tint} width={strokeWidths.emphasis} dash="6 5" />
        </>
      )}
    </svg>
  );
}
