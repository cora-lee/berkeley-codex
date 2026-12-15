// EXPLORATION (quests on the map): a quest as a walk across the map. Pure rules, no drawing.
// Swift: static functions on a `QuestRoute` struct.

import type { GeoCoordinate } from '../models/CampusMap';
import type { Quest, QuestSpot } from '../models/Quest';
import type { ArtCircle, ArtPoint, QuestPinState } from '../models/IllustratedMap';
import { distance, formatDistance } from './campusMap';
import { toMapPoint } from './location';
import { ART_PIXELS_PER_METER, toArtPoint } from './illustratedMap';

/** An easy walking pace. */
const WALKING_METERS_PER_MINUTE = 70;
/** Time at each spot: finding the thing, framing the photo. */
const MINUTES_PER_SPOT = 3;
/** How close counts as "at" a spot. Natively a `CLCircularRegion` of this radius. */
export const ARRIVAL_RADIUS_METERS = 30;
/** Ground cleared from the fog around a spot you've photographed. */
const CLEARING_RADIUS_METERS = 55;
/** The hint circle for the next spot: big enough to search, offset so the spot isn't simply its centre. */
const HINT_RADIUS_METERS = 85;
const HINT_OFFSET_METERS = 35;

/**
 * Spots follow the quest's numbering. The next one is the lowest-numbered spot not photographed yet, so the route
 * reads as one walk even when spots are photographed out of order.
 */
export function pinState(spot: QuestSpot, quest: Quest, isDone: (spotId: string) => boolean): QuestPinState {
  if (isDone(spot.id)) return 'done';
  const next = quest.spots.find((s) => !isDone(s.id));
  return next?.id === spot.id ? 'next' : 'ahead';
}

/** How many spots in a row, from the first, are photographed: how far along the route the walked line runs. */
export function walkedSpotCount(quest: Quest, isDone: (spotId: string) => boolean): number {
  const firstOpen = quest.spots.findIndex((s) => !isDone(s.id));
  return firstOpen === -1 ? quest.spots.length : firstOpen;
}

export function nextRouteSpot(quest: Quest, isDone: (spotId: string) => boolean): QuestSpot | null {
  return quest.spots.find((s) => !isDone(s.id)) ?? null;
}

/** Walking distance from spot to spot along the route, in meters (straight lines, so a little short). */
export function routeLength(quest: Quest): number {
  return quest.spots.reduce((total, spot, i) => {
    const previous = quest.spots[i - 1];
    return previous ? total + distance(toMapPoint(previous.coordinate), toMapPoint(spot.coordinate)) : total;
  }, 0);
}

/** Walking plus time at each spot, to the nearest five minutes. */
export function questMinutes(meters: number, spotCount: number): number {
  return Math.max(5, Math.round((meters / WALKING_METERS_PER_MINUTE + spotCount * MINUTES_PER_SPOT) / 5) * 5);
}

/** "4 spots · 670 m · about 20 min" */
export function formatRouteSummary(quest: Quest): string {
  const meters = routeLength(quest);
  const count = quest.spots.length;
  return `${count} ${count === 1 ? 'spot' : 'spots'} · ${formatDistance(meters).toLowerCase()} · about ${questMinutes(meters, count)} min`;
}

/** "120 m away" */
export function formatAway(from: GeoCoordinate, to: GeoCoordinate): string {
  return `${formatDistance(distance(toMapPoint(from), toMapPoint(to))).toLowerCase()} away`;
}

function lerp(a: GeoCoordinate, b: GeoCoordinate, t: number): GeoCoordinate {
  return { latitude: a.latitude + (b.latitude - a.latitude) * t, longitude: a.longitude + (b.longitude - a.longitude) * t };
}

/**
 * PROTOTYPE ONLY: where to draw "you" for a given amount of progress. On the way to the next spot, or a short walk
 * short of the first one before starting. NATIVE: Core Location.
 */
export function simulatedPosition(quest: Quest, doneCount: number): GeoCoordinate {
  const first = quest.spots[0];
  if (!first) return { latitude: 0, longitude: 0 };
  const next = quest.spots[doneCount];
  const previous = quest.spots[doneCount - 1];
  if (!next) return previous?.coordinate ?? first.coordinate;
  if (!previous) return { latitude: first.coordinate.latitude - 0.0006, longitude: first.coordinate.longitude - 0.0004 };
  return lerp(previous.coordinate, next.coordinate, 0.55);
}

/** Fog-of-war: a clearing around each spot you've photographed. */
export function fogClearings(spots: QuestSpot[]): ArtCircle[] {
  return spots.map((spot) => ({ center: toArtPoint(spot.coordinate), radius: CLEARING_RADIUS_METERS * ART_PIXELS_PER_METER }));
}

/**
 * Fog-of-war: a circle the next spot is somewhere inside. The centre is nudged a fixed, spot-specific way so the
 * spot is never dead centre, and the same every time the map is drawn.
 */
export function fogHint(spot: QuestSpot): ArtCircle {
  const angle = ([...spot.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 360) * (Math.PI / 180);
  const point = toArtPoint(spot.coordinate);
  const offset = HINT_OFFSET_METERS * ART_PIXELS_PER_METER;
  return {
    center: { x: point.x + Math.cos(angle) * offset, y: point.y + Math.sin(angle) * offset },
    radius: HINT_RADIUS_METERS * ART_PIXELS_PER_METER,
  };
}

export function arrivalCircle(spot: QuestSpot): ArtCircle {
  return { center: toArtPoint(spot.coordinate), radius: ARRIVAL_RADIUS_METERS * ART_PIXELS_PER_METER };
}

/**
 * The route split where you are: the part already walked (through every photographed spot) and the part ahead.
 * Works on art points or campus-map meters alike.
 */
export function splitRoute<P extends ArtPoint>(points: P[], doneCount: number, you: P | null): { walked: P[]; ahead: P[] } {
  if (doneCount <= 0) return { walked: [], ahead: you ? [you, ...points] : points };
  if (doneCount >= points.length) return { walked: points, ahead: [] };
  const walked = points.slice(0, doneCount);
  const rest = points.slice(doneCount);
  return you ? { walked: [...walked, you], ahead: [you, ...rest] } : { walked, ahead: [walked[walked.length - 1]!, ...rest] };
}
