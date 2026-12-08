import type { MapPoint } from '../models/CampusMap';
import { CAMERA_LIMITS, ZOOM_STEP, distance, metersPerPoint } from './campusMap';

/**
 * Merges map pins that would overlap on screen into one numbered cluster, so a zoomed-out map stays readable.
 * Swift: MapKit does this for you with `MKAnnotationView.clusteringIdentifier` and `MKClusterAnnotation`;
 * this module goes away once the map is native. See NATIVE_TODO.md.
 */

/** Anything that sits on the map at a point. */
export interface ClusterablePin {
  id: string;
  position: MapPoint;
}

/** Swift: `struct MapPinCluster<Pin>: Identifiable` */
export interface PinCluster<Pin extends ClusterablePin> {
  id: string;
  /** Average of the members' positions; where the cluster is drawn. */
  position: MapPoint;
  members: Pin[];
}

/** Pins whose centres are closer than this on screen merge. A little under a pin's width, so rings may touch but never stack. */
const CLUSTER_RADIUS_POINTS = 52;

/**
 * The view model doesn't know the map's height, so the radius is judged against a typical iPhone map viewport.
 * Close enough: clustering only has to stop pins piling up, not match pixels.
 */
const REFERENCE_MAP_HEIGHT = 560;

/** The radius changes in steps rather than continuously, so clusters don't reshuffle on every frame of a pinch. */
const CLUSTER_LEVEL_STEP = 1.25;

/** At the closest zoom every pin shows on its own, so a cluster can always be opened up. */
const CLUSTERING_STOPS_AT = CAMERA_LIMITS.minDistance * 1.05;

/** Ground distance, in meters, under which two pins merge at this camera distance. 0 means no clustering. */
export function clusterRadius(cameraDistance: number): number {
  if (cameraDistance <= CLUSTERING_STOPS_AT) return 0;
  const level = Math.round(Math.log(cameraDistance) / Math.log(CLUSTER_LEVEL_STEP));
  return CLUSTER_RADIUS_POINTS * metersPerPoint(Math.pow(CLUSTER_LEVEL_STEP, level), REFERENCE_MAP_HEIGHT);
}

function centroid(points: MapPoint[]): MapPoint {
  const sum = points.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
  return { x: sum.x / points.length, y: sum.y / points.length };
}

function makeGroup<Pin extends ClusterablePin>(members: Pin[]): PinCluster<Pin> {
  // Membership, not order of discovery, names the cluster, so the same group keeps the same identity.
  const id = `cluster-${members.map((m) => m.id).sort().join('+')}`;
  return { id, position: centroid(members.map((m) => m.position)), members };
}

/**
 * Splits pins into lone pins and clusters of two or more.
 * Pins in `keepApart` (the selected pin) always stay on their own.
 */
export function clusterPins<Pin extends ClusterablePin>(
  pins: Pin[],
  radius: number,
  keepApart: ReadonlySet<string> = new Set(),
): { singles: Pin[]; clusters: PinCluster<Pin>[] } {
  if (radius <= 0) return { singles: pins, clusters: [] };
  const loose = pins.filter((p) => !keepApart.has(p.id));
  const fixed = pins.filter((p) => keepApart.has(p.id));

  // Greedy pass: each unclaimed pin gathers the unclaimed pins around it.
  const claimed = new Set<string>();
  let groups: PinCluster<Pin>[] = [];
  for (const pin of loose) {
    if (claimed.has(pin.id)) continue;
    const members = loose.filter((other) => !claimed.has(other.id) && distance(pin.position, other.position) < radius);
    members.forEach((m) => claimed.add(m.id));
    groups.push(makeGroup(members));
  }

  // Groups whose centres still sit within the radius would overlap on screen too; fold them together.
  for (let pair = overlappingPair(groups, radius); pair; pair = overlappingPair(groups, radius)) {
    const [a, b] = pair;
    groups = [...groups.filter((g) => g !== a && g !== b), makeGroup([...a.members, ...b.members])];
  }

  return {
    singles: [...fixed, ...groups.flatMap((g) => (g.members.length === 1 ? g.members : []))],
    clusters: groups.filter((g) => g.members.length > 1),
  };
}

function overlappingPair<Pin extends ClusterablePin>(groups: PinCluster<Pin>[], radius: number): [PinCluster<Pin>, PinCluster<Pin>] | null {
  for (const [i, a] of groups.entries()) {
    const b = groups.slice(i + 1).find((other) => distance(a.position, other.position) < radius);
    if (b) return [a, b];
  }
  return null;
}

/**
 * How close the camera has to come for a cluster to open up: far enough in that its two furthest-apart
 * members are more than a cluster radius apart. Always at least one zoom step in, never past the closest zoom.
 */
export function expansionDistance(cluster: PinCluster<ClusterablePin>, cameraDistance: number): number {
  const spread = Math.max(...cluster.members.flatMap((a) => cluster.members.map((b) => distance(a.position, b.position))));
  const radiusPerMeterOfDistance = clusterRadius(cameraDistance) / cameraDistance;
  const splitsAt = radiusPerMeterOfDistance > 0 ? (spread / radiusPerMeterOfDistance) * 0.8 : cameraDistance;
  return Math.max(CAMERA_LIMITS.minDistance, Math.min(splitsAt, cameraDistance / ZOOM_STEP));
}
