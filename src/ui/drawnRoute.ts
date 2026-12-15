// EXPLORATION (quests on the map): a walking route drawn by hand between spots ("Draw it, don't construct it").
// Pure geometry, no DOM: the body of a Swift `DrawnRoute: Shape`'s `path(in:)`.

import type { ArtPoint } from '../models/IllustratedMap';

/** How far each leg bows out to one side, as a share of its length. Alternates, so the walk meanders. */
const BOW = 0.12;

/** A gentle bend between two spots: the leg's midpoint, pushed sideways. */
function bend(a: ArtPoint, b: ArtPoint, side: number): ArtPoint {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  return { x: (a.x + b.x) / 2 + (-dy / length) * length * BOW * side, y: (a.y + b.y) / 2 + (dx / length) * length * BOW * side };
}

/**
 * SVG path data for a smooth, slightly meandering line through `points` in order (Catmull-Rom through each spot and
 * a bent midpoint per leg). `seed` picks which way the first leg bows, so different quests don't bend alike.
 */
export function drawnRoutePath(points: ArtPoint[], seed = 0): string {
  if (points.length < 2) return '';
  const through: ArtPoint[] = [];
  points.forEach((point, i) => {
    through.push(point);
    const next = points[i + 1];
    if (next) through.push(bend(point, next, (i + seed) % 2 === 0 ? 1 : -1));
  });
  const at = (i: number) => through[Math.max(0, Math.min(through.length - 1, i))]!;
  let d = `M${at(0).x.toFixed(1)} ${at(0).y.toFixed(1)}`;
  for (let i = 0; i < through.length - 1; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}
