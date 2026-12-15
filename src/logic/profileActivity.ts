import type { CampusEvent } from '../models/CampusEvent';
import type { CareReport, CareReportStatus } from '../models/CareReport';
import type { SiteReport } from '../models/SiteReport';
import type { Species } from '../models/Species';
import { compareEvents } from './calendar';
import { formatCareTitle } from './careReport';
import { formatChecks, formatRequestTitle, formatSitePlace, isLikelyFixed } from './siteReport';

/** How far a request has got with the grounds team. Swift: `enum MaintenanceStage: Int, CaseIterable { case sent, received, fixed }` */
export type MaintenanceStage = 'sent' | 'received' | 'fixed';

export const maintenanceStages: { stage: MaintenanceStage; label: string }[] = [
  { stage: 'sent', label: 'Sent' },
  { stage: 'received', label: 'In progress' },
  { stage: 'fixed', label: 'Fixed' },
];

/**
 * Where tapping a request goes: the map, opened on the request's pin, or the plant's page for a request sent from the camera.
 * Swift: `enum MaintenanceDestination: Hashable { case map(reportId: String), plant(speciesId: String) }`
 */
export type MaintenanceDestination = { kind: 'map'; reportId: string } | { kind: 'plant'; speciesId: string };

/** One request the user sent, ready to list. Swift: `struct MaintenanceItem: Identifiable`. */
export interface MaintenanceItem {
  id: string;
  /** "Sent 3d ago" */
  eyebrow: string;
  /** What's wrong, e.g. "Broken sprinkler · Flooding". */
  title: string;
  /** What and where, e.g. "California Buckeye · Near Memorial Glade". */
  subtitle: string;
  /** What other students or the team said, e.g. "3 say it's still there". */
  note: string;
  stage: MaintenanceStage;
  /** Students say it's gone, but the grounds team hasn't closed it yet. */
  isLikelyFixed: boolean;
  photoUrl: string | null;
  destination: MaintenanceDestination;
}

export function stageFor(status: CareReportStatus): MaintenanceStage {
  return status === 'resolved' ? 'fixed' : status;
}

function sentAgo(reportedAgo: string): string {
  return reportedAgo === 'now' ? 'Sent just now' : `Sent ${reportedAgo} ago`;
}

function isDone(item: MaintenanceItem): boolean {
  return item.stage === 'fixed' || item.isLikelyFixed;
}

/**
 * The requests this user sent: from the map (`SiteReport`) and from the camera's plant care card (`CareReport`).
 * Open ones first, newest first within each group. Native: fetched from the backend with each request's latest status.
 */
export function maintenanceItems(siteReports: SiteReport[], careReports: CareReport[], species: Species[], handle: string): MaintenanceItem[] {
  const fromCamera: MaintenanceItem[] = careReports.map((r) => ({
    id: r.id,
    eyebrow: sentAgo(r.reportedAgo),
    title: formatCareTitle(r.conditions, r.note),
    subtitle: [species.find((s) => s.id === r.speciesId)?.commonName, formatSitePlace(r.place)].filter(Boolean).join(' · '),
    note: `To ${r.recipient}`,
    stage: stageFor(r.status),
    isLikelyFixed: false,
    photoUrl: null,
    destination: { kind: 'plant', speciesId: r.speciesId },
  }));
  const fromMap: MaintenanceItem[] = siteReports
    .filter((r) => r.reportedBy === handle)
    .map((r) => {
      const likelyFixed = r.status !== 'resolved' && isLikelyFixed(r);
      return {
        id: r.id,
        eyebrow: sentAgo(r.reportedAgo),
        title: formatRequestTitle(r.problems, r.note),
        subtitle: [r.subject?.name, formatSitePlace(r.place)].filter(Boolean).join(' · '),
        note: r.status === 'resolved' ? 'The grounds team marked it fixed' : formatChecks(r.stillThereCount, r.goneCount),
        stage: stageFor(r.status),
        isLikelyFixed: likelyFixed,
        photoUrl: r.photoUrls[0] ?? null,
        destination: { kind: 'map', reportId: r.id },
      };
    });
  // Both arrays are oldest first; the camera's requests are the newest of the session.
  const newestFirst = [...fromCamera.reverse(), ...fromMap.reverse()];
  return [...newestFirst.filter((item) => !isDone(item)), ...newestFirst.filter(isDone)];
}

/** e.g. "2 open · 1 fixed", or "" when there are none. */
export function formatMaintenanceSummary(items: MaintenanceItem[]): string {
  if (items.length === 0) return '';
  const done = items.filter(isDone).length;
  const open = items.length - done;
  return [open > 0 ? `${open} open` : '', done > 0 ? `${done} fixed` : ''].filter(Boolean).join(' · ');
}

/** Events the user is going to or hosting: what's next (soonest first) and what they've been to (latest first). */
export function myEvents(events: CampusEvent[], today: string): { upcoming: CampusEvent[]; past: CampusEvent[] } {
  const mine = events.filter((event) => event.isGoing || event.isMine);
  return {
    upcoming: mine.filter((event) => event.date >= today).sort(compareEvents),
    past: mine.filter((event) => event.date < today).sort((a, b) => compareEvents(b, a)),
  };
}
