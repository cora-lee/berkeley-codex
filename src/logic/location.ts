import type { GeoCoordinate, LocationState, MapPoint } from '../models/CampusMap';

/** The campus model's (0, 0). Matches `center` in campus-model.json. */
export const CAMPUS_ORIGIN: GeoCoordinate = { latitude: 37.87115, longitude: -122.25935 };

const METERS_PER_DEGREE_LATITUDE = 110_574;
const METERS_PER_DEGREE_LONGITUDE_AT_EQUATOR = 111_320;

/** Latitude / longitude → campus-map meters. Flat-earth is accurate to well under a meter across campus. */
export function toMapPoint(coordinate: GeoCoordinate, origin: GeoCoordinate = CAMPUS_ORIGIN): MapPoint {
  const longitudeScale = METERS_PER_DEGREE_LONGITUDE_AT_EQUATOR * Math.cos((origin.latitude * Math.PI) / 180);
  return {
    x: (coordinate.longitude - origin.longitude) * longitudeScale,
    y: (coordinate.latitude - origin.latitude) * METERS_PER_DEGREE_LATITUDE,
  };
}

/** Campus-map meters → latitude / longitude. The inverse of `toMapPoint`. */
export function fromMapPoint(point: MapPoint, origin: GeoCoordinate = CAMPUS_ORIGIN): GeoCoordinate {
  const longitudeScale = METERS_PER_DEGREE_LONGITUDE_AT_EQUATOR * Math.cos((origin.latitude * Math.PI) / 180);
  return { latitude: origin.latitude + point.y / METERS_PER_DEGREE_LATITUDE, longitude: origin.longitude + point.x / longitudeScale };
}

/** The area the 3D model covers, in campus-map meters. */
const MAPPED_AREA = { minX: -790, maxX: 840, minY: -545, maxY: 490 } as const;

export function isOnCampus(point: MapPoint): boolean {
  return point.x >= MAPPED_AREA.minX && point.x <= MAPPED_AREA.maxX && point.y >= MAPPED_AREA.minY && point.y <= MAPPED_AREA.maxY;
}

/** Short status line for the map's location chip. */
export function locationLabel(state: LocationState): string {
  switch (state.status) {
    case 'idle':
    case 'locating':
      return 'LOCATING…';
    case 'live':
      return `GPS · ±${Math.max(1, Math.round(state.accuracy))} M`;
    case 'offCampus':
      return 'Off campus · demo spot';
    case 'denied':
      return 'Location off · demo spot';
    case 'unavailable':
      return 'No GPS · demo spot';
  }
}

/**
 * Starts watching the device position and reports `LocationState` changes. Returns a stop function.
 * NATIVE: `CLLocationManager` with `requestWhenInUseAuthorization()` — see NATIVE_TODO.md.
 */
export function watchLocation(onChange: (state: LocationState) => void): () => void {
  // Browsers only expose GPS on secure origins (https or localhost).
  if (typeof navigator === 'undefined' || !('geolocation' in navigator) || !window.isSecureContext) {
    onChange({ status: 'unavailable' });
    return () => undefined;
  }
  onChange({ status: 'locating' });
  const id = navigator.geolocation.watchPosition(
    ({ coords }) => {
      const position = toMapPoint({ latitude: coords.latitude, longitude: coords.longitude });
      onChange(isOnCampus(position) ? { status: 'live', position, accuracy: coords.accuracy } : { status: 'offCampus' });
    },
    (error) => onChange({ status: error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable' }),
    { enableHighAccuracy: true, maximumAge: 5_000, timeout: 20_000 },
  );
  return () => navigator.geolocation.clearWatch(id);
}
