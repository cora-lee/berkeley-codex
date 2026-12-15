// EXPLORATION (quests on the map). Pure geometry for the hand-painted campus map from Figma "MAP VIEW".
// Swift: an `IllustratedMap` enum of static functions.

import type { GeoCoordinate, MapCamera, MapPoint } from '../models/CampusMap';
import type { ArtCamera, ArtPoint, ViewportInsets, ViewportSize } from '../models/IllustratedMap';
import { FIELD_OF_VIEW, metersPerPoint } from './campusMap';
import { CAMPUS_ORIGIN, fromMapPoint, toMapPoint } from './location';

/** Size of the art in pixels. Matches the `campusIllustration` asset. */
export const ILLUSTRATION_SIZE: ViewportSize = { width: 1404, height: 823 };

/**
 * The painting isn't to survey scale, so latitude and longitude map onto it with a separate linear fit per axis,
 * pinned to the roads that bound campus: Oxford Street on the west edge, Hearst Avenue on the north and Bancroft Way
 * on the south. Good to a building or so inside campus; the Campanile is painted a little north of where it stands.
 */
const GEO_FIT = {
  /** Oxford Street. */
  westLongitude: -122.2665,
  westX: 290,
  /** Hearst Avenue. */
  northLatitude: 37.8755,
  northY: 125,
  pixelsPerDegreeLongitude: 50_000,
  pixelsPerDegreeLatitude: 92_700,
} as const;

/** Art pixels per meter along each axis at campus: the painting is stretched north–south. */
export const ART_PIXELS_PER_METER_EAST =
  GEO_FIT.pixelsPerDegreeLongitude / toMapPoint({ latitude: CAMPUS_ORIGIN.latitude, longitude: CAMPUS_ORIGIN.longitude + 1 }).x;
export const ART_PIXELS_PER_METER_NORTH = GEO_FIT.pixelsPerDegreeLatitude / 110_574;

/** Art pixels per meter, roughly: the painting is stretched north–south. Good enough to size circles of ground. */
export const ART_PIXELS_PER_METER = (GEO_FIT.pixelsPerDegreeLongitude / 87_800 + GEO_FIT.pixelsPerDegreeLatitude / 110_574) / 2;

export function toArtPoint(coordinate: GeoCoordinate): ArtPoint {
  return {
    x: GEO_FIT.westX + (coordinate.longitude - GEO_FIT.westLongitude) * GEO_FIT.pixelsPerDegreeLongitude,
    y: GEO_FIT.northY + (GEO_FIT.northLatitude - coordinate.latitude) * GEO_FIT.pixelsPerDegreeLatitude,
  };
}

export function toGeoCoordinate(point: ArtPoint): GeoCoordinate {
  return {
    latitude: GEO_FIT.northLatitude - (point.y - GEO_FIT.northY) / GEO_FIT.pixelsPerDegreeLatitude,
    longitude: GEO_FIT.westLongitude + (point.x - GEO_FIT.westX) / GEO_FIT.pixelsPerDegreeLongitude,
  };
}

/** Campus-map meters → the painting. */
export function mapPointToArt(point: MapPoint): ArtPoint {
  return toArtPoint(fromMapPoint(point));
}

export function artToMapPoint(point: ArtPoint): MapPoint {
  return toMapPoint(toGeoCoordinate(point));
}

/** A point as fractions (0…1) of the art's width and height, for `Positioned`. */
export function artFraction(point: ArtPoint): { x: number; y: number } {
  return { x: point.x / ILLUSTRATION_SIZE.width, y: point.y / ILLUSTRATION_SIZE.height };
}

export const NO_INSETS: ViewportInsets = { top: 0, bottom: 0, leading: 0, trailing: 0 };

/** The smallest zoom at which the art still covers the view, apart from the `overscroll` edges (see `clampedCamera`). */
export function minimumZoom(viewport: ViewportSize, overscroll: ViewportInsets = NO_INSETS): number {
  return Math.max(
    (viewport.width - overscroll.leading - overscroll.trailing) / ILLUSTRATION_SIZE.width,
    (viewport.height - overscroll.top - overscroll.bottom) / ILLUSTRATION_SIZE.height,
  );
}

/**
 * Keeps the camera over the art, so the view never shows past the painting's edges, except under `overscroll`:
 * edges of the view something opaque covers (the floating card), where running off the painting can't be seen.
 * Without that slack a portrait view over this landscape painting couldn't bring the south of campus above the card.
 */
export function clampedCamera(camera: ArtCamera, viewport: ViewportSize, overscroll: ViewportInsets = NO_INSETS): ArtCamera {
  const zoom = Math.max(camera.zoom, minimumZoom(viewport, overscroll));
  const clamp = (value: number, low: number, high: number) => (low > high ? (low + high) / 2 : Math.min(Math.max(value, low), high));
  return {
    zoom,
    center: {
      x: clamp(
        camera.center.x,
        (viewport.width / 2 - overscroll.leading) / zoom,
        ILLUSTRATION_SIZE.width - (viewport.width / 2 - overscroll.trailing) / zoom,
      ),
      y: clamp(
        camera.center.y,
        (viewport.height / 2 - overscroll.top) / zoom,
        ILLUSTRATION_SIZE.height - (viewport.height / 2 - overscroll.bottom) / zoom,
      ),
    },
  };
}

/**
 * Frames a set of points inside the view, clear of the insets, no closer than `maxZoom`. `overscroll`: see `clampedCamera`.
 * Swift: the `MapCameraPosition` a `Map` would get from `.rect(_:)` with edge padding.
 */
export function fitCamera(
  points: ArtPoint[],
  viewport: ViewportSize,
  insets: ViewportInsets,
  maxZoom: number,
  overscroll: ViewportInsets = NO_INSETS,
): ArtCamera {
  if (points.length === 0) {
    return clampedCamera({ center: { x: ILLUSTRATION_SIZE.width / 2, y: ILLUSTRATION_SIZE.height / 2 }, zoom: 0 }, viewport);
  }
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const usableWidth = Math.max(1, viewport.width - insets.leading - insets.trailing);
  const usableHeight = Math.max(1, viewport.height - insets.top - insets.bottom);
  const zoom = Math.min(maxZoom, usableWidth / Math.max(1, maxX - minX), usableHeight / Math.max(1, maxY - minY));
  // Centre the box in the space between the insets, not in the whole view.
  return clampedCamera(
    {
      zoom,
      center: {
        x: (minX + maxX) / 2 - (insets.leading - insets.trailing) / 2 / zoom,
        y: (minY + maxY) / 2 - (insets.top - insets.bottom) / 2 / zoom,
      },
    },
    viewport,
    overscroll,
  );
}

/** Centres one point in the space between the insets at a set zoom. */
export function focusCamera(point: ArtPoint, zoom: number, viewport: ViewportSize, insets: ViewportInsets, overscroll: ViewportInsets = NO_INSETS): ArtCamera {
  return fitCamera([point], viewport, insets, zoom, overscroll);
}

/**
 * Where the whole painting sits relative to the view's top-left corner, in points.
 * Swift: `.frame(width:height:)` then `.offset(x:y:)` on the `Image`.
 */
export function artFrame(camera: ArtCamera, viewport: ViewportSize): { x: number; y: number; width: number; height: number } {
  return {
    x: viewport.width / 2 - camera.center.x * camera.zoom,
    y: viewport.height / 2 - camera.center.y * camera.zoom,
    width: ILLUSTRATION_SIZE.width * camera.zoom,
    height: ILLUSTRATION_SIZE.height * camera.zoom,
  };
}

/** The middle of a set of points: where a whole route sits, for one pin standing for it. */
export function centroid(points: ArtPoint[]): ArtPoint {
  if (points.length === 0) return { x: ILLUSTRATION_SIZE.width / 2, y: ILLUSTRATION_SIZE.height / 2 };
  return {
    x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
    y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
  };
}

export function uniformInsets(value: number): ViewportInsets {
  return { top: value, bottom: value, leading: value, trailing: value };
}

// ─── The painted map on the Map tab ──────────────────────────────────────────
// The tab keeps a `MapCamera` (meters, distance), shared with the 3D profile maps. The painted renderer reads it as an
// `ArtCamera`: the painting's zoom follows the camera's distance using the north–south scale.

/**
 * Closest the painted map zooms: about 2 points per art pixel on an iPhone-sized map, past which the brushwork goes soft.
 * Swift: the painted map's `MapCameraBounds(minimumDistance:)`.
 */
export const PAINTED_MIN_DISTANCE = 550;

/**
 * The map height the painted scale is set for. A camera distance always shows the painting at the same scale, whatever
 * the map's real height, so a camera the view model fits (see `cameraForArt`) frames the same art on screen.
 * Swift: the painted map's own scale; MapKit's distance isn't involved.
 */
export const PAINTED_REFERENCE_HEIGHT = 596;

/** Screen points per art pixel for a camera distance. */
export function paintedZoom(distance: number): number {
  return 1 / (metersPerPoint(distance, PAINTED_REFERENCE_HEIGHT) * ART_PIXELS_PER_METER_NORTH);
}

/** The camera distance that shows the painting at `zoom`. The inverse of `paintedZoom`. */
export function distanceForPaintedZoom(zoom: number): number {
  const metersPerScreenPoint = 1 / (zoom * ART_PIXELS_PER_METER_NORTH);
  return (metersPerScreenPoint * PAINTED_REFERENCE_HEIGHT) / (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360));
}

/** Where the painted map is looking, for a camera. `overscroll`: see `clampedCamera`. */
export function paintedArtCamera(camera: MapCamera, viewport: ViewportSize, overscroll: ViewportInsets = NO_INSETS): ArtCamera {
  return clampedCamera({ center: mapPointToArt(camera.center), zoom: paintedZoom(camera.distance) }, viewport, overscroll);
}

/** A camera framing the painting the way `art` does, keeping the rest of `camera` (heading, pitch). */
export function cameraForArt(camera: MapCamera, art: ArtCamera): MapCamera {
  return { ...camera, center: artToMapPoint(art.center), distance: distanceForPaintedZoom(art.zoom) };
}

/**
 * A drag of (dx, dy) screen points on the painted map, as a camera move. The painting's two axes have different
 * scales, so each is converted on its own; the ground stays under the finger.
 */
export function paintedPan(camera: MapCamera, dx: number, dy: number): MapCamera {
  const zoom = paintedZoom(camera.distance);
  return {
    ...camera,
    center: {
      x: camera.center.x - dx / (zoom * ART_PIXELS_PER_METER_EAST),
      y: camera.center.y + dy / (zoom * ART_PIXELS_PER_METER_NORTH),
    },
  };
}
