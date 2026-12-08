import type { CareReportStatus } from '../models/CareReport';
import type { SiteProblem, SiteReport, SiteSubject } from '../models/SiteReport';
import { CARE_RECIPIENT } from './careReport';
import { toMapPoint } from './location';
import { currentUser } from './sampleData';

type SiteReportRow = [
  problems: SiteProblem[],
  place: string,
  latitude: number,
  longitude: number,
  reportedBy: string,
  reportedAgo: string,
  status: CareReportStatus,
  stillThereCount: number,
  goneCount: number,
  lastCheckedAgo: string | null,
  subject: SiteSubject | null,
];

/**
 * Maintenance requests students already sent (two of them the signed-in student's), on paths and roads around campus. Sample data.
 * Native: fetched from the backend with the open Facilities work requests.
 */
const siteReportRows: SiteReportRow[] = [
  [['crackedSidewalk'], 'Doe Library', 37.872612, -122.259712, 'glade_walker', '3d', 'received', 4, 0, '1h', null],
  [['litter'], 'Sproul Plaza', 37.869861, -122.259045, 'sproul_sam', '2h', 'sent', 2, 0, '20m', null],
  [['flooding'], 'Strawberry Creek', 37.870152, -122.260741, 'creekside_jo', '5h', 'received', 3, 1, '40m', null],
  [['pothole'], 'Hearst Mining Circle', 37.874508, -122.257398, 'bearcub', '1w', 'received', 6, 0, '3h', null],
  [['brokenSprinkler', 'flooding'], 'Memorial Glade', 37.873318, -122.258312, 'mossbot', '1d', 'sent', 1, 0, '8h', null],
  [['fallenBranch', 'blockedPath'], 'Eucalyptus Grove', 37.871043, -122.263962, 'fogcatcher', '2d', 'received', 1, 3, '2h', null],
  [['litter'], 'Faculty Glade', 37.871288, -122.256902, 'acorn_annie', '12m', 'sent', 0, 0, null, null],
  // Sent from the California Buckeye pin's card (`sighting-6`), so it badges that pin instead of getting its own.
  [['drySoil', 'wilting'], 'Memorial Glade', 37.873158, -122.259578, 'bearcub', '1d', 'sent', 2, 0, '3h',
    { kingdom: 'plants', targetId: 'species-14', sightingId: 'sighting-6', name: 'California Buckeye' }],
  // The signed-in student's own requests, so My Fawns' Maintenance tab has one in progress and one fixed.
  [['brokenSprinkler'], 'Valley Life Sciences Building', 37.871399, -122.262367, currentUser.handle, '4d', 'received', 2, 0, '5h', null],
  [['litter'], 'Sather Gate', 37.870362, -122.259468, currentUser.handle, '2w', 'resolved', 3, 4, '6d', null],
];

export const seedSiteReports: SiteReport[] = siteReportRows.map(
  ([problems, place, latitude, longitude, reportedBy, reportedAgo, status, stillThereCount, goneCount, lastCheckedAgo, subject], index) => ({
    id: `site-seed-${index + 1}`,
    problems,
    position: toMapPoint({ latitude, longitude }),
    place,
    subject,
    locationSource: subject ? 'subject' : 'gps',
    photoUrls: [],
    reportedBy,
    recipient: CARE_RECIPIENT,
    status,
    reportedAgo,
    stillThereCount,
    goneCount,
    myCheck: null,
    lastCheckedAgo,
  }),
);
