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
  // Broken and damaged plants, each sent from its pin's card, so they badge those pins on the map.
  [['damagedPlant'], 'Memorial Glade', 37.873429, -122.258849, 'glade_walker', '3h', 'sent', 3, 0, '30m',
    { kingdom: 'plants', targetId: 'species-27', sightingId: 'sighting-7', name: 'California Poppy' }],
  [['fallenBranch', 'damagedPlant'], 'Sather Tower', 37.871656, -122.257916, 'sather_steps', '1d', 'received', 5, 0, '2h',
    { kingdom: 'plants', targetId: 'species-11', sightingId: 'sighting-22', name: 'Blue Oak' }],
  [['deadBranches'], "Women's Faculty Club", 37.872633, -122.254445, 'golden_bear', '4d', 'received', 2, 1, '1d',
    { kingdom: 'plants', targetId: 'species-16', sightingId: 'sighting-8', name: 'Pacific Madrone' }],
  [['damagedPlant'], 'Strawberry Creek', 37.869938, -122.260932, 'creekside_jo', '6h', 'sent', 1, 0, '1h',
    { kingdom: 'plants', targetId: 'species-10', sightingId: 'sighting-26', name: 'Western Sycamore' }],
  [['damagedPlant', 'drySoil'], 'Haviland Hall', 37.873691, -122.262081, 'cal_botany', '2d', 'sent', 2, 0, '5h',
    { kingdom: 'plants', targetId: 'species-6', sightingId: 'sighting-13', name: 'Black Sage' }],
  [['fallenBranch'], 'Valley Life Sciences', 37.872262, -122.261467, 'redwood_rae', '20m', 'sent', 0, 0, null,
    { kingdom: 'plants', targetId: 'species-31', sightingId: 'sighting-17', name: 'Big-leaf Maple' }],
  // The signed-in student's own requests, so My Fawns' Maintenance tab has one in progress and one fixed.
  [['brokenSprinkler'], 'Valley Life Sciences Building', 37.871399, -122.262367, currentUser.handle, '4d', 'received', 2, 0, '5h', null],
  [['litter'], 'Sather Gate', 37.870362, -122.259468, currentUser.handle, '2w', 'resolved', 3, 4, '6d', null],
];

export const seedSiteReports: SiteReport[] = siteReportRows.map(
  ([problems, place, latitude, longitude, reportedBy, reportedAgo, status, stillThereCount, goneCount, lastCheckedAgo, subject], index) => ({
    id: `site-seed-${index + 1}`,
    problems,
    note: '',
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
