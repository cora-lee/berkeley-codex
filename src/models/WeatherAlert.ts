import type { MapPoint } from './CampusMap';

/** The kinds of weather that make campus unsafe to wander. Swift: `enum WeatherHazard: String, CaseIterable`. */
export type WeatherHazard = 'flood' | 'wind' | 'smoke' | 'heat';

/**
 * How sure and how soon. A watch means it may happen; a warning means it is happening or about to.
 * The app treats advisories (heat, wind) as watches. Swift: `enum AlertLevel` (WeatherKit `WeatherSeverity`, reduced).
 */
export type AlertLevel = 'watch' | 'warning';

/**
 * An official alert covering campus. Swift: `struct WeatherAlert: Identifiable`, built from WeatherKit `WeatherAlert`
 * (or the National Weather Service CAP feed).
 */
export interface WeatherAlert {
  id: string;
  hazard: WeatherHazard;
  level: AlertLevel;
  /** The issuer's own name for it, e.g. "Flash Flood Warning". */
  event: string;
  /** e.g. "National Weather Service". WeatherKit requires the source to be shown. */
  source: string;
  /** When it ends, in minutes after midnight local time. Swift: `expirationDate: Date`. */
  endMinute: number;
  /** The issuer's page for it. Swift: `detailsURL: URL`. */
  detailsUrl: string;
}

/**
 * The alert the app is reacting to. `ended` is the few hours after one expires, when damage can still be about.
 * Swift: `enum CampusAlertState { case none, active(WeatherAlert), ended(WeatherAlert) }`.
 */
export type CampusAlertState =
  | { status: 'none' }
  | { status: 'active'; alert: WeatherAlert }
  | { status: 'ended'; alert: WeatherAlert };

/**
 * How the whole app responds:
 * - `normal`: no alert; the app encourages going out as usual.
 * - `caution`: a watch; nudges soften and the risky parts of campus are flagged.
 * - `stayIn`: a warning; the app stops encouraging anyone to go out.
 * - `allClear`: an alert just ended; a short note about damage left behind.
 * Swift: `enum AlertResponse`.
 */
export type AlertResponse = 'normal' | 'caution' | 'stayIn' | 'allClear';

/**
 * A strip along a line (a creek), or an outlined area (a grove).
 * Swift: `enum HazardZoneShape { case corridor(points: [MapPoint], width: Double), area(outline: [MapPoint]) }`.
 */
export type HazardZoneShape =
  | { kind: 'corridor'; points: MapPoint[]; /** Meters, edge to edge. */ width: number }
  | { kind: 'area'; outline: MapPoint[] };

/**
 * A part of campus that is dangerous in one kind of weather. Official alerts cover the whole county,
 * so the app keeps its own campus areas per hazard. Swift: `struct HazardZone: Identifiable`.
 */
export interface HazardZone {
  id: string;
  hazard: WeatherHazard;
  /** e.g. "Strawberry Creek". */
  name: string;
  /** Words in an event's meeting place that put it in this zone, e.g. ["creek"]. Lowercase. */
  placeKeywords: string[];
  shape: HazardZoneShape;
  /** Where its name sits on the map. */
  labelPosition: MapPoint;
}

/** How strongly an area is marked on the map: a warning's zone, or a watch's. Swift: `enum HazardTone`. */
export type HazardTone = 'severe' | 'caution';

/** An area to draw over the map. Swift: the `MapPolygon` / `MapPolyline` content for a `HazardZone`. */
export interface MapHazardOverlay {
  id: string;
  shape: HazardZoneShape;
  tone: HazardTone;
}
