/**
 * Campus geometry, in meters on a flat local plane centered on the campus.
 * `x` grows east, `y` grows north. Swift: `struct MapPoint: Hashable { var x: Double; var y: Double }`.
 */
export interface MapPoint {
  x: number;
  y: number;
}

/** Swift: `struct CampusBuilding: Identifiable` */
export interface CampusBuilding {
  id: string;
  name: string | null;
  /** Roof height in meters. */
  height: number;
  footprint: MapPoint[];
}

/** OpenStreetMap highway classes, grouped by how they are drawn. Swift: `enum CampusPathKind` */
export type CampusPathKind = 'road' | 'service' | 'walkway' | 'steps';

/** Swift: `struct CampusPath: Identifiable` */
export interface CampusPath {
  id: string;
  kind: CampusPathKind;
  points: MapPoint[];
}

/** Swift: `enum CampusSpaceKind` */
export type CampusSpaceKind = 'lawn' | 'woods';

/** Swift: `struct CampusSpace: Identifiable` */
export interface CampusSpace {
  id: string;
  kind: CampusSpaceKind;
  outline: MapPoint[];
}

/** Swift: `struct CampusModel` — decoded from `campus-model.json` (OpenStreetMap contributors, ODbL). */
export interface CampusModel {
  buildings: CampusBuilding[];
  paths: CampusPath[];
  spaces: CampusSpace[];
  creek: MapPoint[];
}

/**
 * A building name drawn on the map. Labels are ranked once; which ones show is decided per frame by collision.
 * Swift: `struct CampusLabel: Identifiable`.
 */
export interface CampusLabel {
  id: string;
  text: string;
  /** A point well inside the footprint, so the name reads as belonging to the building. */
  position: MapPoint;
  /** Roof height in meters; 3D and oblique renderers lift the label onto the roof. */
  elevation: number;
  /** Side of a square with the footprint's area, in meters. A label shows once the building is big enough on screen. */
  footprintSize: number;
  /** Higher wins when labels collide. */
  priority: number;
}

/** Swift: `enum CampusModelState { case loading, ready(CampusModel), failed }` */
export type CampusModelState =
  | { status: 'loading' }
  | { status: 'ready'; model: CampusModel }
  | { status: 'failed' };

/** A plant someone spotted and pinned on campus. Swift: `struct Sighting: Identifiable` */
export interface Sighting {
  id: string;
  speciesId: string;
  /** Nearest named spot, e.g. "Memorial Glade". */
  place: string;
  coordinate: GeoCoordinate;
  /** Handle of the person who pinned it. */
  spottedBy: string;
  /** Human readable, e.g. "2h". */
  spottedAgo: string;
}

/**
 * Where the map camera looks. Swift: `MapCamera(centerCoordinate:distance:heading:pitch:)`.
 * `heading` is degrees clockwise from north, `pitch` is degrees down from straight overhead.
 */
export interface MapCamera {
  center: MapPoint;
  distance: number;
  heading: number;
  pitch: number;
}

/** Swift: `CLLocationCoordinate2D` */
export interface GeoCoordinate {
  latitude: number;
  longitude: number;
}

/**
 * Where the user's position comes from. Swift: `enum LocationState` driven by `CLLocationManager`.
 * Every state except `live` falls back to the demo spot so the map still works off campus.
 */
export type LocationState =
  | { status: 'idle' }
  | { status: 'locating' }
  | { status: 'live'; position: MapPoint; accuracy: number }
  | { status: 'offCampus' }
  | { status: 'denied' }
  | { status: 'unavailable' };
