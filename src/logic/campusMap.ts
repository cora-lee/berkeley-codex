import type {
  CampusBuilding,
  CampusModel,
  CampusPath,
  CampusPathKind,
  CampusSpace,
  CampusSpaceKind,
  CampusMapStyle,
  MapCamera,
  MapPoint,
} from '../models/CampusMap';

// ─── Decoding ────────────────────────────────────────────────────────────────
// Swift: `Decodable` conformances. The raw file is an OpenStreetMap extract (ODbL):
// buildings `{ id, name?, h, p }`, paths `{ t, n?, p }`, spaces `{ t, p }`, with `p` as `[x, y]` pairs.

type RawPoint = [number, number];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function decodePoints(value: unknown): MapPoint[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((pair: unknown): MapPoint[] => {
    if (!Array.isArray(pair) || pair.length < 2) return [];
    const [x, y] = pair as RawPoint;
    return typeof x === 'number' && typeof y === 'number' ? [{ x, y }] : [];
  });
}

function pathKind(osmType: string): CampusPathKind {
  if (['secondary', 'secondary_link', 'tertiary', 'tertiary_link', 'residential', 'unclassified'].includes(osmType)) return 'road';
  if (osmType === 'service') return 'service';
  if (osmType === 'steps') return 'steps';
  return 'walkway';
}

function spaceKind(osmType: string): CampusSpaceKind {
  return osmType === 'wood' || osmType === 'scrub' ? 'woods' : 'lawn';
}

/**
 * Strawberry Creek mostly runs in culverts, so OSM has no clean line for it.
 * A hand-placed course gives orientation without claiming survey precision.
 */
export const CREEK_COURSE: MapPoint[] = [
  { x: -760, y: -150 },
  { x: -470, y: -120 },
  { x: -240, y: -105 },
  { x: -60, y: -140 },
  { x: 140, y: -95 },
  { x: 330, y: -60 },
  { x: 560, y: 10 },
];

export function decodeCampusModel(json: unknown): CampusModel | null {
  if (!isRecord(json) || !Array.isArray(json.buildings)) return null;

  const buildings: CampusBuilding[] = json.buildings.flatMap((raw: unknown, index): CampusBuilding[] => {
    if (!isRecord(raw)) return [];
    const footprint = decodePoints(raw.p);
    if (footprint.length < 3) return [];
    return [
      {
        id: typeof raw.id === 'string' ? raw.id : `building-${index}`,
        name: typeof raw.name === 'string' ? raw.name : null,
        height: typeof raw.h === 'number' ? raw.h : 10,
        footprint,
      },
    ];
  });

  const paths: CampusPath[] = (Array.isArray(json.paths) ? json.paths : []).flatMap((raw: unknown, index): CampusPath[] => {
    if (!isRecord(raw) || typeof raw.t !== 'string' || raw.t === 'construction' || raw.t === 'platform') return [];
    const points = decodePoints(raw.p);
    return points.length < 2 ? [] : [{ id: `path-${index}`, kind: pathKind(raw.t), points }];
  });

  const spaces: CampusSpace[] = (Array.isArray(json.spaces) ? json.spaces : []).flatMap((raw: unknown, index): CampusSpace[] => {
    if (!isRecord(raw) || typeof raw.t !== 'string') return [];
    const outline = decodePoints(raw.p);
    return outline.length < 3 ? [] : [{ id: `space-${index}`, kind: spaceKind(raw.t), outline }];
  });

  return { buildings, paths, spaces, creek: CREEK_COURSE };
}

// ─── Geometry ────────────────────────────────────────────────────────────────

export function distance(a: MapPoint, b: MapPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** "40 M", "1.2 KM" — rounded the way walking distances are read out. */
export function formatDistance(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} KM`;
  return `${Math.max(10, Math.round(meters / 10) * 10)} M`;
}

// ─── Styles ──────────────────────────────────────────────────────────────────
// EXPLORATION: pixel-style alternatives to the realistic map. Keep the one that wins, delete the rest.

export const mapStyles: CampusMapStyle[] = ['realistic', 'pixel3D', 'inkDither', 'dotMatrix', 'crossStitch', 'illustrated'];

export const mapStyleNames: Record<CampusMapStyle, string> = {
  realistic: 'Realistic',
  pixel3D: 'Pixel 3D',
  inkDither: 'Ink dither',
  dotMatrix: 'Dot matrix',
  crossStitch: 'Cross-stitch',
  illustrated: 'Illustrated',
};

/** Flat styles ignore pitch and draw straight down. */
export const isFlatMapStyle = (style: CampusMapStyle): boolean =>
  style === 'dotMatrix' || style === 'crossStitch' || style === 'illustrated';

/** Styles drawn from the sampled grid rather than the vector outlines. */
export const usesCampusRaster = (style: CampusMapStyle): boolean => style === 'dotMatrix' || style === 'crossStitch';

export function nextMapStyle(style: CampusMapStyle): CampusMapStyle {
  return mapStyles[(mapStyles.indexOf(style) + 1) % mapStyles.length] ?? 'realistic';
}

// ─── Camera ──────────────────────────────────────────────────────────────────

/** Vertical field of view of the 3D camera, degrees. Flat styles use the same scale so zoom feels identical. */
export const FIELD_OF_VIEW = 36;

/** Ground meters covered by one screen point at the camera's distance. */
export function metersPerPoint(distance: number, viewportHeight: number): number {
  return (2 * distance * Math.tan((FIELD_OF_VIEW * Math.PI) / 360)) / viewportHeight;
}

export const CAMERA_LIMITS = {
  minDistance: 180,
  maxDistance: 1500,
  minPitch: 25,
  maxPitch: 62,
  /** The camera center stays inside the mapped area. */
  bounds: { minX: -700, maxX: 760, minY: -480, maxY: 420 },
} as const;

/** Each zoom button press scales the distance by this factor. */
export const ZOOM_STEP = 1.6;

/** Opens on the heart of campus, with the user's spot in the lower half. */
export const initialCamera = (focus: MapPoint): MapCamera => ({
  center: { x: focus.x + 70, y: focus.y - 30 },
  distance: 900,
  heading: 20,
  pitch: 40,
});

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function clampCamera(camera: MapCamera): MapCamera {
  const { bounds } = CAMERA_LIMITS;
  return {
    center: { x: clamp(camera.center.x, bounds.minX, bounds.maxX), y: clamp(camera.center.y, bounds.minY, bounds.maxY) },
    distance: clamp(camera.distance, CAMERA_LIMITS.minDistance, CAMERA_LIMITS.maxDistance),
    heading: ((camera.heading % 360) + 360) % 360,
    pitch: clamp(camera.pitch, CAMERA_LIMITS.minPitch, CAMERA_LIMITS.maxPitch),
  };
}

export function zoomed(camera: MapCamera, direction: 'in' | 'out'): MapCamera {
  const factor = direction === 'in' ? 1 / ZOOM_STEP : ZOOM_STEP;
  return clampCamera({ ...camera, distance: camera.distance * factor });
}

/** Pans so `point` sits at the center, moving in closer if the camera is far out. */
export function focused(camera: MapCamera, point: MapPoint): MapCamera {
  return clampCamera({ ...camera, center: point, distance: Math.min(camera.distance, 520) });
}

/**
 * Moves the camera center by a screen-space drag, so the ground follows the finger.
 * `metersPerPoint` comes from the renderer at the current distance.
 */
export function panned(camera: MapCamera, dx: number, dy: number, metersPerPoint: number): MapCamera {
  const h = (camera.heading * Math.PI) / 180;
  // Screen right is the heading rotated 90° clockwise; screen up is the heading itself.
  const east = -(dx * Math.cos(h) + -dy * Math.sin(h)) * metersPerPoint;
  const north = -(-dx * Math.sin(h) + -dy * Math.cos(h)) * metersPerPoint;
  return clampCamera({ ...camera, center: { x: camera.center.x + east, y: camera.center.y + north } });
}
