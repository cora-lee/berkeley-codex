import type { CampusModel, CampusPathKind, CampusRaster, CampusSpace, CampusTileKind, MapPoint } from '../models/CampusMap';

// Pure geometry for the flat, pixel-style campus maps. Swift: a `CampusRaster` initializer plus free functions.

/** Meters per tile for the dot-matrix and cross-stitch maps. */
export const RASTER_CELL_SIZE = 4;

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

function distanceToSegment(p: MapPoint, a: MapPoint, b: MapPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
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

const PATH_TILE: Record<CampusPathKind, CampusTileKind> = { road: 'road', service: 'road', walkway: 'walkway', steps: 'walkway' };
const PATH_HALF_WIDTH: Record<CampusPathKind, number> = { road: 4, service: 2.5, walkway: 1.2, steps: 1.5 };
const CREEK_HALF_WIDTH = 4;

/**
 * Samples the campus onto a grid. Later layers win: lawns, woods, the creek, walkways, roads, then buildings on top.
 * Thin lines are widened by a fraction of a tile so a 2 m walkway still shows up on a 4 m grid.
 */
export function rasterizeCampus(model: CampusModel, cellSize: number): CampusRaster {
  const all = [...model.buildings.flatMap((b) => b.footprint), ...model.spaces.flatMap((s) => s.outline)];
  const minX = Math.floor(Math.min(...all.map((p) => p.x)) / cellSize) * cellSize;
  const minY = Math.floor(Math.min(...all.map((p) => p.y)) / cellSize) * cellSize;
  const columns = Math.ceil((Math.max(...all.map((p) => p.x)) - minX) / cellSize) + 1;
  const rows = Math.ceil((Math.max(...all.map((p) => p.y)) - minY) / cellSize) + 1;
  const tiles: CampusTileKind[] = new Array<CampusTileKind>(columns * rows).fill('ground');
  const heights: number[] = new Array<number>(columns * rows).fill(0);

  const center = (column: number, row: number): MapPoint => ({ x: minX + (column + 0.5) * cellSize, y: minY + (row + 0.5) * cellSize });
  const range = (points: MapPoint[], margin: number) => ({
    c0: Math.max(0, Math.floor((Math.min(...points.map((p) => p.x)) - margin - minX) / cellSize)),
    c1: Math.min(columns - 1, Math.floor((Math.max(...points.map((p) => p.x)) + margin - minX) / cellSize)),
    r0: Math.max(0, Math.floor((Math.min(...points.map((p) => p.y)) - margin - minY) / cellSize)),
    r1: Math.min(rows - 1, Math.floor((Math.max(...points.map((p) => p.y)) + margin - minY) / cellSize)),
  });

  const fillPolygon = (outline: MapPoint[], kind: CampusTileKind, height = 0) => {
    const { c0, c1, r0, r1 } = range(outline, 0);
    for (let row = r0; row <= r1; row++) {
      for (let column = c0; column <= c1; column++) {
        if (!polygonContains(outline, center(column, row))) continue;
        tiles[row * columns + column] = kind;
        heights[row * columns + column] = height;
      }
    }
  };

  const strokeLine = (points: MapPoint[], halfWidth: number, kind: CampusTileKind) => {
    const reach = halfWidth + cellSize * 0.35;
    for (const [a, b] of segments(points, false)) {
      const { c0, c1, r0, r1 } = range([a, b], reach);
      for (let row = r0; row <= r1; row++) {
        for (let column = c0; column <= c1; column++) {
          if (distanceToSegment(center(column, row), a, b) <= reach) tiles[row * columns + column] = kind;
        }
      }
    }
  };

  for (const kind of ['lawn', 'woods'] as const) {
    for (const space of model.spaces) if (space.kind === kind) fillPolygon(space.outline, kind);
  }
  strokeLine(model.creek, CREEK_HALF_WIDTH, 'water');
  for (const kind of ['walkway', 'steps', 'service', 'road'] as const) {
    for (const path of model.paths) if (path.kind === kind) strokeLine(path.points, PATH_HALF_WIDTH[kind], PATH_TILE[kind]);
  }
  for (const building of model.buildings) fillPolygon(building.footprint, 'building', building.height);

  return { cellSize, origin: { x: minX, y: minY }, columns, rows, tiles, heights };
}
