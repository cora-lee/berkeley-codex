import type { MapCamera, MapPoint } from '../models/CampusMap';
import type { CampusEvent } from '../models/CampusEvent';
import type { AlertResponse, CampusAlertState, HazardZone, WeatherAlert, WeatherHazard } from '../models/WeatherAlert';
import { clampCamera, CREEK_COURSE, distance } from './campusMap';
import { formatTime } from './calendar';

// One rulebook for how the app behaves under a weather alert. Every view model reads from here, so the feed,
// map and events always agree. Swift: a single `AlertPolicy` type the view models share.

/* ---------- campus hazard areas ---------- */

/**
 * The parts of campus each hazard makes dangerous. Smoke and heat cover everywhere, so they have none.
 * Hand-drawn in campus-map meters. Native: bundled JSON, reviewed with UC Berkeley Environment, Health & Safety.
 */
export const campusHazardZones: HazardZone[] = [
  {
    id: 'zone-creek',
    hazard: 'flood',
    name: 'Strawberry Creek',
    placeKeywords: ['creek', 'grinnell'],
    // Banks and the paths beside them: about 35 m either side of the water.
    shape: { kind: 'corridor', points: CREEK_COURSE, width: 70 },
    labelPosition: { x: -60, y: -140 },
  },
  {
    id: 'zone-grove',
    hazard: 'wind',
    name: 'Eucalyptus Grove',
    placeKeywords: ['eucalyptus'],
    // Blue gums drop heavy limbs in wind, without warning.
    shape: {
      kind: 'area',
      outline: [
        { x: -575, y: -55 },
        { x: -500, y: -75 },
        { x: -395, y: -50 },
        { x: -355, y: 10 },
        { x: -385, y: 65 },
        { x: -480, y: 80 },
        { x: -570, y: 50 },
      ],
    },
    labelPosition: { x: -470, y: 5 },
  },
];

/* ---------- response ---------- */

export function alertResponse(state: CampusAlertState): AlertResponse {
  switch (state.status) {
    case 'none':
      return 'normal';
    case 'active':
      return state.alert.level === 'warning' ? 'stayIn' : 'caution';
    case 'ended':
      return 'allClear';
  }
}

/** The active alert, or null when there is none or it has ended. */
export function activeAlert(state: CampusAlertState): WeatherAlert | null {
  return state.status === 'active' ? state.alert : null;
}

/** True when the app should stop nudging anyone outside. */
export const discouragesOutings = (state: CampusAlertState): boolean => alertResponse(state) === 'stayIn';

/** Areas to avoid right now. Empty when nothing is active. */
export function activeHazardZones(state: CampusAlertState): HazardZone[] {
  const alert = activeAlert(state);
  return alert ? campusHazardZones.filter((zone) => zone.hazard === alert.hazard) : [];
}

/* ---------- geometry ---------- */

function distanceToSegment(p: MapPoint, a: MapPoint, b: MapPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function isInsidePolygon(p: MapPoint, outline: MapPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i];
    const b = outline[j];
    if (!a || !b) continue;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

export function isInZone(point: MapPoint, zone: HazardZone): boolean {
  const { shape } = zone;
  if (shape.kind === 'area') return isInsidePolygon(point, shape.outline);
  return shape.points.slice(1).some((b, i) => {
    const a = shape.points[i];
    return a !== undefined && distanceToSegment(point, a, b) <= shape.width / 2;
  });
}

/**
 * The zone's edge as one closed outline, so every renderer can fill and stroke it the same way.
 * A corridor is its line pushed out half the width on each side (mitred at the bends, which are gentle).
 * Swift: `MapPolygon(coordinates:)` takes the same outline.
 */
export function hazardOutline(shape: HazardZone['shape']): MapPoint[] {
  if (shape.kind === 'area') return shape.outline;
  const { points, width } = shape;
  const half = width / 2;
  const normals = points.map((p, i) => {
    const before = points[Math.max(0, i - 1)] ?? p;
    const after = points[Math.min(points.length - 1, i + 1)] ?? p;
    const dx = after.x - before.x;
    const dy = after.y - before.y;
    const length = Math.hypot(dx, dy) || 1;
    return { x: -dy / length, y: dx / length };
  });
  const left = points.map((p, i) => ({ x: p.x + (normals[i]?.x ?? 0) * half, y: p.y + (normals[i]?.y ?? 0) * half }));
  const right = points.map((p, i) => ({ x: p.x - (normals[i]?.x ?? 0) * half, y: p.y - (normals[i]?.y ?? 0) * half }));
  return [...left, ...right.reverse()];
}

/** The first zone the point falls in, or null. */
export function zoneAt(point: MapPoint, zones: HazardZone[]): HazardZone | null {
  return zones.find((zone) => isInZone(point, zone)) ?? null;
}

/** The zone an event's meeting place names, or null. Events carry a place name, not a coordinate. */
export function zoneForPlace(place: string, zones: HazardZone[]): HazardZone | null {
  const text = place.toLowerCase();
  return zones.find((zone) => zone.placeKeywords.some((keyword) => text.includes(keyword))) ?? null;
}

/** Frames the user and a hazard area together, never closer than the usual opening view. */
export function alertCamera(camera: MapCamera, user: MapPoint, zoneCenter: MapPoint): MapCamera {
  return clampCamera({
    ...camera,
    center: { x: (user.x + zoneCenter.x) / 2, y: (user.y + zoneCenter.y) / 2 },
    distance: Math.max(900, distance(user, zoneCenter) * 2.4),
  });
}

/* ---------- copy ---------- */

/** What the alert banner says. Swift: `struct AlertBannerContent`. */
export interface AlertBannerContent {
  response: Exclude<AlertResponse, 'normal'>;
  /** "Flash Flood Warning until 6 PM" */
  title: string;
  body: string;
  /** "National Weather Service" */
  source: string;
}

const WHAT_TO_DO: Record<WeatherHazard, Record<'watch' | 'warning', string>> = {
  flood: {
    warning: 'Flooding is happening or about to. Stay indoors and away from Strawberry Creek. Exploring can wait.',
    watch: 'Flooding is possible today. If you go out, stay off the creek paths and keep to higher ground.',
  },
  wind: {
    warning: 'Strong gusts can bring down branches. Stay indoors, and well away from the Eucalyptus Grove.',
    watch: 'Gusty today. Keep clear of the Eucalyptus Grove and other big trees.',
  },
  smoke: {
    warning: 'The air is unhealthy to breathe. Stay indoors with the windows shut.',
    watch: 'The air may bother sensitive lungs. Keep any time outside short.',
  },
  heat: {
    warning: 'Dangerous heat. Stay somewhere cool and drink water.',
    watch: 'A hot afternoon. If you go out, go early or late, stay in the shade and bring water.',
  },
};

const AFTERMATH: Record<WeatherHazard, string> = {
  flood: 'Creek paths may be washed out or slippery for a while. If you see damage, request maintenance on the map.',
  wind: 'Branches may still be down or hanging loose. If you see one, request maintenance on the map.',
  smoke: 'The air is clearing. Ease back into time outside.',
  heat: 'It has cooled off. Plants may look stressed; a care report helps the grounds team.',
};

/** Shown at the top of the feed, map and events while an alert is on or just ended. */
export function alertBanner(state: CampusAlertState): AlertBannerContent | null {
  switch (state.status) {
    case 'none':
      return null;
    case 'active':
      return {
        response: state.alert.level === 'warning' ? 'stayIn' : 'caution',
        title: `${state.alert.event} until ${formatTime(state.alert.endMinute)}`,
        body: WHAT_TO_DO[state.alert.hazard][state.alert.level],
        source: state.alert.source,
      };
    case 'ended':
      return {
        response: 'allClear',
        title: `${state.alert.event} has ended`,
        body: AFTERMATH[state.alert.hazard],
        source: state.alert.source,
      };
  }
}

const CAUTION_HEADLINE: Record<WeatherHazard, string> = {
  flood: 'Flooding is possible today. Plenty to find away from the creek, on higher ground.',
  wind: 'Gusty today. Look out on the open lawns, not under the big trees.',
  smoke: 'Hazy air today. Keep any looking short, or watch from a window.',
  heat: 'Hot this afternoon. Early morning and dusk are the times to look, in the shade.',
};

/** Just after an alert ends, the usual "after rain" nudge would send people to soft banks and loose branches. */
const AFTERMATH_HEADLINE: Record<WeatherHazard, string | null> = {
  flood: 'The flood has passed, but creek banks stay soft for a day or two. Look from the paths, not the water’s edge.',
  wind: 'Branches can still come down after a windstorm. Look on the open lawns for now.',
  smoke: null,
  heat: null,
};

/**
 * Replaces the feed's "go out and look" line while an alert is on. Null keeps the usual headline.
 * A warning never suggests going out, whatever the weather would usually bring out.
 */
export function alertHeadline(state: CampusAlertState): string | null {
  if (state.status === 'ended') return AFTERMATH_HEADLINE[state.alert.hazard];
  const alert = activeAlert(state);
  if (!alert) return null;
  return alert.level === 'warning'
    ? 'Not a day for looking. Everything out there will still be there once this passes.'
    : CAUTION_HEADLINE[alert.hazard];
}

/** Under a map card: why directions are off, or null when they are on. */
export function pinAlertNote(state: CampusAlertState, zone: HazardZone | null): string | null {
  const alert = activeAlert(state);
  if (!alert) return null;
  if (alert.level === 'warning') return `${alert.event}. Directions are off until it ends.`;
  return zone ? `In the ${zone.name} ${alert.hazard === 'flood' ? 'flood' : 'risk'} area. Directions are off.` : null;
}

/** True when the map should not route anyone to this spot. */
export function blocksDirections(state: CampusAlertState, zone: HazardZone | null): boolean {
  return pinAlertNote(state, zone) !== null;
}

/**
 * A line on an event that meets while the alert is on, or null. Events are outdoors by nature,
 * so a warning flags every one before it ends; a watch flags only those meeting inside a zone.
 */
export function eventAlertNote(event: CampusEvent, state: CampusAlertState, today: string): string | null {
  const alert = activeAlert(state);
  if (!alert || event.date !== today || event.startMinute >= alert.endMinute) return null;
  if (alert.level === 'warning') return `${alert.event}. Check with the host before you go.`;
  const zone = zoneForPlace(event.place, activeHazardZones(state));
  return zone ? `${alert.event}: this meets by ${zone.name}. Check with the host.` : null;
}

const HAZARD_RISK: Record<WeatherHazard, string> = {
  flood: 'Flood risk',
  wind: 'Falling branches',
  smoke: 'Smoke',
  heat: 'Heat',
};

/** The name on a shaded area, e.g. "Flood risk · Strawberry Creek". */
export const hazardZoneLabel = (zone: HazardZone): string => `${HAZARD_RISK[zone.hazard]} · ${zone.name}`;
