import type { CampusSpace, MapPoint } from '../models/CampusMap';

// Pure geometry on the campus model: polygon tests and tree scattering. Swift: free functions.

/** Consecutive point pairs: segments of a polyline, or edges of a closed polygon. */
export function segments(points: MapPoint[], closed: boolean): [MapPoint, MapPoint][] {
  const pairs: [MapPoint, MapPoint][] = [];
  points.forEach((point, i) => {
    const next = points[i + 1] ?? (closed ? points[0] : undefined);
    if (next) pairs.push([point, next]);
  });
  return pairs;
}

export function polygonArea(points: MapPoint[]): number {
  const sum = segments(points, true).reduce((total, [a, b]) => total + a.x * b.y - b.x * a.y, 0);
  return Math.abs(sum / 2);
}

export function polygonContains(points: MapPoint[], p: MapPoint): boolean {
  return segments(points, true).reduce((inside, [a, b]) => {
    const crosses = a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x;
    return crosses ? !inside : inside;
  }, false);
}

export interface TreeSpot extends MapPoint {
  /** Crown radius in meters. */
  size: number;
}

/** Deterministic points inside a space, one per `areaPerTree` square meters (capped), so trees land in the same place every load. */
export function scatterTrees(space: CampusSpace, areaPerTree: number): TreeSpot[] {
  const { outline } = space;
  const xs = outline.map((p) => p.x);
  const ys = outline.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const count = Math.min(40, Math.floor(polygonArea(outline) / areaPerTree));
  let state = [...space.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const random = () => (state = (state * 1664525 + 1013904223) >>> 0) / 4294967296;
  const spots: TreeSpot[] = [];
  for (let attempt = 0; spots.length < count && attempt < count * 8; attempt++) {
    const point = { x: minX + random() * (maxX - minX), y: minY + random() * (maxY - minY) };
    if (polygonContains(outline, point)) spots.push({ ...point, size: 4 + random() * 4 });
  }
  return spots;
}
