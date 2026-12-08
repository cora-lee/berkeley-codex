import type { CampusModel, MapCamera, MapPoint } from '../models/CampusMap';
import { CAMERA_LIMITS, FIELD_OF_VIEW, clampCamera, decodeCampusModel } from './campusMap';

/** Room around the outermost pins, in meters, so their tags are not cut off. */
const FIT_PADDING = 140;
/** The tilted view puts the ground center below mid-frame and pins stand up from it, so aim a little north of the spots. */
const PIN_LIFT_SHARE = 0.18;
/** Closest the fitted camera comes, so a single pin still shows its surroundings. */
const FIT_MIN_DISTANCE = 320;
const FIT_PITCH = 38;

/**
 * A camera looking straight north that keeps every point in view.
 * Swift: `MapCameraPosition.rect(MKMapRect(containing:))`, which MapKit fits for you.
 */
export function fittedCamera(points: MapPoint[]): MapCamera {
  if (points.length === 0) return clampCamera({ center: { x: 0, y: 0 }, distance: CAMERA_LIMITS.maxDistance, heading: 0, pitch: FIT_PITCH });
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const span = Math.max(maxX - minX, maxY - minY) + FIT_PADDING * 2;
  const distance = Math.max(FIT_MIN_DISTANCE, span / (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360)));
  return clampCamera({ center: { x: (minX + maxX) / 2, y: (minY + maxY) / 2 + span * PIN_LIFT_SHARE }, distance, heading: 0, pitch: FIT_PITCH });
}

let campusModelRequest: Promise<CampusModel | null> | null = null;

/**
 * The campus model for maps embedded in profiles. Swift: decoded once from the bundle.
 * TODO: share one loader with `useMapViewModel` (it keeps its own copy for now).
 */
export function loadCampusModel(): Promise<CampusModel | null> {
  campusModelRequest ??= fetch(`${import.meta.env.BASE_URL}data/campus-model.json`)
    .then((response) => (response.ok ? response.json() : null))
    .then((json: unknown) => decodeCampusModel(json))
    .catch(() => null);
  return campusModelRequest;
}
