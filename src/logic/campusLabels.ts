import type { CampusLabel, CampusModel, MapPoint } from '../models/CampusMap';
import { polygonArea, polygonContains, segments } from './campusGeometry';

// ─── Which buildings get a name ──────────────────────────────────────────────

/**
 * One label per named building, highest priority first. Big and tall buildings win collisions,
 * so the Campanile and the large halls show before the small houses around them.
 */
export function buildingLabels(model: CampusModel): CampusLabel[] {
  const byText = new Map<string, CampusLabel>();
  for (const building of model.buildings) {
    if (!building.name) continue;
    const text = labelText(building.name);
    if (!text) continue;
    const footprintSize = Math.sqrt(polygonArea(building.footprint));
    const label: CampusLabel = {
      id: `label-${building.id}`,
      text,
      position: interiorPoint(building.footprint),
      elevation: building.height,
      footprintSize,
      priority: footprintSize * (1 + building.height / 40),
    };
    // Some names repeat across wings; keep the biggest.
    const existing = byText.get(text);
    if (!existing || existing.priority < label.priority) byText.set(text, label);
  }
  return [...byText.values()].sort((a, b) => b.priority - a.priority);
}

/** Map names stay short: "Chou Hall (North Academic Building)" reads as "Chou Hall". */
export function labelText(name: string): string {
  return name.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * A point deep inside the polygon (an approximate pole of inaccessibility), so L-shaped and courtyard buildings
 * get their name on the building rather than in the courtyard.
 */
export function interiorPoint(polygon: MapPoint[]): MapPoint {
  const edges = segments(polygon, true);
  const xs = polygon.map((p) => p.x);
  const ys = polygon.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const centroid = { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };

  const clearance = (p: MapPoint) => (polygonContains(polygon, p) ? Math.min(...edges.map(([a, b]) => distanceToSegment(p, a, b))) : -1);

  const steps = 10;
  let best = centroid;
  let bestClearance = clearance(centroid);
  for (let i = 0; i <= steps; i++) {
    for (let j = 0; j <= steps; j++) {
      const p = { x: minX + ((maxX - minX) * i) / steps, y: minY + ((maxY - minY) * j) / steps };
      const c = clearance(p);
      if (c > bestClearance) {
        best = p;
        bestClearance = c;
      }
    }
  }
  return best;
}

function distanceToSegment(p: MapPoint, a: MapPoint, b: MapPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

// ─── Which labels show this frame ────────────────────────────────────────────

/** Swift: `CGRect`, stored as edges. */
export interface ScreenRect {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/** A label projected onto the screen for this frame, in points. */
export interface LabelPlacement {
  id: string;
  /** Center of the label. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** How big the building is on screen. */
  footprintPoints: number;
}

/** A building has to be about this many points across before its name shows. */
const MIN_FOOTPRINT_POINTS = 22;
/** Clear space kept around each label, in points. */
const LABEL_GAP = 6;
/** Labels stay this far inside the map's edge, in points. */
const EDGE_INSET = 4;

/**
 * Greedy collision: walks labels in priority order and keeps each one that fits inside `bounds` (the map minus the
 * controls floating over it) without touching a kept label or an obstacle (pins, the user dot). Stable as the camera moves because the order never changes.
 */
export function visibleLabelIds(placements: LabelPlacement[], obstacles: ScreenRect[], bounds: ScreenRect): Set<string> {
  const kept: ScreenRect[] = [];
  const ids = new Set<string>();
  for (const label of placements) {
    if (label.footprintPoints < MIN_FOOTPRINT_POINTS) continue;
    const rect: ScreenRect = {
      minX: label.x - label.width / 2,
      maxX: label.x + label.width / 2,
      minY: label.y - label.height / 2,
      maxY: label.y + label.height / 2,
    };
    if (rect.minX < bounds.minX + EDGE_INSET || rect.minY < bounds.minY + EDGE_INSET || rect.maxX > bounds.maxX - EDGE_INSET || rect.maxY > bounds.maxY - EDGE_INSET) continue;
    if (kept.some((other) => overlaps(rect, other, LABEL_GAP)) || obstacles.some((other) => overlaps(rect, other, 0))) continue;
    kept.push(rect);
    ids.add(label.id);
  }
  return ids;
}

function overlaps(a: ScreenRect, b: ScreenRect, gap: number): boolean {
  return a.minX < b.maxX + gap && b.minX < a.maxX + gap && a.minY < b.maxY + gap && b.minY < a.maxY + gap;
}
