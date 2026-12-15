import type { MapPoint } from './CampusMap';
import type { CareReportStatus } from './CareReport';
import type { Kingdom } from './Animal';

/**
 * Swift: `enum SiteProblem: String, CaseIterable { case litter, flooding, crackedSidewalk, pothole, fallenBranch, brokenSprinkler, blockedPath,
 * injuredAnimal, trappedAnimal, drySoil, wilting, deadBranches, damagedPlant }`
 */
export type SiteProblem =
  | 'litter'
  | 'flooding'
  | 'crackedSidewalk'
  | 'pothole'
  | 'fallenBranch'
  | 'brokenSprinkler'
  | 'blockedPath'
  | 'injuredAnimal'
  | 'trappedAnimal'
  | 'drySoil'
  | 'wilting'
  | 'deadBranches'
  | 'damagedPlant';

/**
 * The plant or animal on the map a request is about, when it was sent from that pin's card.
 * Swift: `struct SiteSubject: Hashable`.
 */
export interface SiteSubject {
  kingdom: Kingdom;
  /** Species or animal id. */
  targetId: string;
  /** The map pin (sighting) the request is about. */
  sightingId: string;
  /** e.g. "Interior Live Oak" */
  name: string;
}

/**
 * A student's answer to "Is it still there?" on someone's report.
 * Swift: `enum SiteCheckAnswer { case stillThere, gone }`
 */
export type SiteCheckAnswer = 'stillThere' | 'gone';

/**
 * A problem a student spotted where they were standing (or at a spot they pinned), sent from the Map tab to the campus grounds team.
 * Everyone sees open reports on the map and can confirm whether the problem is still there.
 * Swift: `struct SiteReport: Identifiable`.
 */
export interface SiteReport {
  id: string;
  problems: SiteProblem[];
  /** What the student typed, in their own words; "" when they only picked problems. */
  note: string;
  /** Where the problem is, in campus-map meters: where the student stood, or the spot they pinned. */
  position: MapPoint;
  /** Nearest named building, e.g. "Doe Library", or "Campus". */
  place: string;
  /** The plant or animal it's about, or null for a spot on campus. */
  subject: SiteSubject | null;
  /** Where `position` came from. */
  locationSource: SiteLocationSource;
  /** Photos the student attached, as local image URLs. Swift: `[Data]` from `PhotosPicker`, uploaded with the report. */
  photoUrls: string[];
  /** Handle of the student who sent it. */
  reportedBy: string;
  recipient: string;
  status: CareReportStatus;
  reportedAgo: string;
  /** How many students said the problem is still there. */
  stillThereCount: number;
  /** How many students said it's gone. */
  goneCount: number;
  /** This user's own answer, or null if they haven't checked it. */
  myCheck: SiteCheckAnswer | null;
  /** When someone last checked it, e.g. "20m", or null if no one has. */
  lastCheckedAgo: string | null;
}

/**
 * Where a report's position came from: the live GPS fix, the demo spot (GPS off or off campus),
 * a spot the student pinned on the map by hand, or the pin of the plant or animal it's about.
 * Swift: `enum SiteLocationSource { case gps, demoSpot, pinned, subject }`
 */
export type SiteLocationSource = 'gps' | 'demoSpot' | 'pinned' | 'subject';

/**
 * Where the map's report card is. `placing` moves the map under a fixed pin to pick the spot.
 * Swift: `enum SiteReportStep { case closed, choosing, placing, sent }`
 */
export type SiteReportStep = 'closed' | 'choosing' | 'placing' | 'sent';
