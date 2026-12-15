import type { CampusLabel, MapPoint } from '../models/CampusMap';
import type { CareReportStatus } from '../models/CareReport';
import type { Kingdom } from '../models/Animal';
import type { SiteCheckAnswer, SiteLocationSource, SiteProblem, SiteReport, SiteSubject } from '../models/SiteReport';
import { CARE_RECIPIENT } from './careReport';
import { distance } from './campusMap';

export const siteProblems: { id: SiteProblem; label: string }[] = [
  { id: 'litter', label: 'Litter' },
  { id: 'flooding', label: 'Flooding' },
  { id: 'crackedSidewalk', label: 'Cracked sidewalk' },
  { id: 'pothole', label: 'Pothole' },
  { id: 'fallenBranch', label: 'Fallen branch' },
  { id: 'brokenSprinkler', label: 'Broken sprinkler' },
  { id: 'blockedPath', label: 'Blocked path' },
  { id: 'injuredAnimal', label: 'Injured animal' },
];

/** For a plant picked on the map. */
export const plantProblems: { id: SiteProblem; label: string }[] = [
  { id: 'drySoil', label: 'Dry soil' },
  { id: 'wilting', label: 'Wilting' },
  { id: 'deadBranches', label: 'Dead branches' },
  { id: 'damagedPlant', label: 'Damaged' },
  { id: 'fallenBranch', label: 'Fallen branch' },
  { id: 'brokenSprinkler', label: 'Broken sprinkler' },
  { id: 'litter', label: 'Litter' },
];

/** For an animal picked on the map. */
export const animalProblems: { id: SiteProblem; label: string }[] = [
  { id: 'injuredAnimal', label: 'Injured' },
  { id: 'trappedAnimal', label: 'Trapped or tangled' },
  { id: 'litter', label: 'Litter nearby' },
];

/** The choices on the request form: tailored to a picked plant or animal, or the general list for a spot. */
export function problemsFor(kingdom: Kingdom | null): { id: SiteProblem; label: string }[] {
  if (kingdom === 'plants') return plantProblems;
  if (kingdom === 'animals') return animalProblems;
  return siteProblems;
}

/** Display name for each problem; the general list's wording wins where lists overlap ("Injured animal", not "Injured"). */
const problemLabels = new Map<SiteProblem, string>([...animalProblems, ...plantProblems, ...siteProblems].map((p) => [p.id, p.label]));

/** Most photos one report can carry. */
export const MAX_SITE_REPORT_PHOTOS = 4;

/** A place name only counts as "near" within this many meters. */
const NEAR_PLACE_DISTANCE = 150;

export function toggledProblem(selected: SiteProblem[], problem: SiteProblem): SiteProblem[] {
  return selected.includes(problem) ? selected.filter((p) => p !== problem) : [...selected, problem];
}

/** The closest named building, or "Campus" when none is close. Native: reverse geocoding against campus regions. */
export function nearestPlace(point: MapPoint, labels: CampusLabel[]): string {
  let best: CampusLabel | null = null;
  for (const label of labels) {
    if (distance(label.position, point) > NEAR_PLACE_DISTANCE) continue;
    if (!best || distance(label.position, point) < distance(best.position, point)) best = label;
  }
  return best?.text ?? 'Campus';
}

export function makeSiteReport(
  id: string,
  problems: SiteProblem[],
  note: string,
  position: MapPoint,
  place: string,
  locationSource: SiteLocationSource,
  photoUrls: string[],
  reportedBy: string,
  subject: SiteSubject | null,
): SiteReport {
  return {
    id,
    problems,
    note: note.trim(),
    position,
    place,
    subject,
    locationSource,
    photoUrls,
    reportedBy,
    recipient: CARE_RECIPIENT,
    status: 'sent',
    reportedAgo: 'now',
    stillThereCount: 0,
    goneCount: 0,
    myCheck: null,
    lastCheckedAgo: null,
  };
}

/** e.g. "#SR-0003" */
export function formatSiteReference(count: number): string {
  return `#SR-${String(count).padStart(4, '0')}`;
}

/** Adds picked photos up to the limit; extras are dropped. */
export function addedPhotos(current: string[], picked: string[]): string[] {
  return [...current, ...picked].slice(0, MAX_SITE_REPORT_PHOTOS);
}

/** e.g. "2 photos", or "" when there are none. */
export function formatPhotoCount(count: number): string {
  if (count === 0) return '';
  return count === 1 ? '1 photo' : `${count} photos`;
}

/** The card's title for a spot, e.g. "Near Doe Library", or "On campus" when no building is close. */
export function formatSitePlace(place: string): string {
  return place === 'Campus' ? 'On campus' : `Near ${place}`;
}

/** In the order the student picked them, e.g. "Dry soil · Wilting". */
export function formatProblems(problems: SiteProblem[]): string {
  return problems.map((p) => problemLabels.get(p) ?? p).join(' · ');
}

/**
 * The short tag on a plant or animal pin waiting on a request: its first problem, e.g. "fallen branch", or
 * "needs care" when the student only typed a note.
 */
export function formatRequestTag(problems: SiteProblem[]): string {
  const first = problems[0];
  return (first ? (problemLabels.get(first) ?? first) : 'Needs care').toLowerCase();
}

/** Longest note a student can type on a request. */
export const MAX_REQUEST_NOTE_LENGTH = 280;

/** A request can go once a problem is picked or a few words are typed. */
export function canSendRequest(pickedCount: number, note: string): boolean {
  return pickedCount > 0 || note.trim().length > 0;
}

/** A request's title: the problems picked, or what the student typed when they picked none. */
export function formatRequestTitle(problems: SiteProblem[], note: string): string {
  return formatProblems(problems) || note.trim() || 'Maintenance request';
}

/** The typed note in quotes, for under the title; null when the note is the title or there is none. */
export function formatRequestNote(pickedCount: number, note: string): string | null {
  return pickedCount > 0 && note.trim() ? `“${note.trim()}”` : null;
}

/** The newest open request about this pin's plant or animal, if any. */
export function openRequestFor(sightingId: string, reports: SiteReport[]): SiteReport | null {
  for (let i = reports.length - 1; i >= 0; i--) {
    const r = reports[i];
    if (r && r.subject?.sightingId === sightingId && !isLikelyFixed(r)) return r;
  }
  return null;
}

/** "Gone" answers needed (and outnumbering "still there") before a report shows as likely fixed. */
export const LIKELY_FIXED_CHECKS = 2;

/** Students say the problem is gone, or the grounds team closed it. The pin fades but stays until the team confirms. */
export function isLikelyFixed(report: SiteReport): boolean {
  if (report.status === 'resolved') return true;
  return report.goneCount >= LIKELY_FIXED_CHECKS && report.goneCount > report.stillThereCount;
}

/** Records this user's answer, replacing an earlier one so each student counts once. */
export function checkedSiteReport(report: SiteReport, answer: SiteCheckAnswer): SiteReport {
  if (report.myCheck === answer) return report;
  const previous = report.myCheck;
  return {
    ...report,
    myCheck: answer,
    stillThereCount: report.stillThereCount + (answer === 'stillThere' ? 1 : 0) - (previous === 'stillThere' ? 1 : 0),
    goneCount: report.goneCount + (answer === 'gone' ? 1 : 0) - (previous === 'gone' ? 1 : 0),
    lastCheckedAgo: 'now',
  };
}

/** e.g. "3 say it's still there · 1 says it's gone", or "No one has checked yet". */
export function formatChecks(stillThereCount: number, goneCount: number): string {
  if (stillThereCount === 0 && goneCount === 0) return 'No one has checked yet';
  const parts: string[] = [];
  if (stillThereCount > 0) parts.push(`${stillThereCount} ${stillThereCount === 1 ? 'says' : 'say'} it's still there`);
  if (goneCount > 0) parts.push(`${goneCount} ${goneCount === 1 ? 'says' : 'say'} it's gone`);
  return parts.join(' · ');
}

/** What the grounds team has done with it, e.g. "Grounds team has it". */
export function formatSiteStatus(status: CareReportStatus): string {
  switch (status) {
    case 'sent':
      return 'Sent to grounds team';
    case 'received':
      return 'Grounds team has it';
    case 'resolved':
      return 'Marked fixed';
  }
}

/** Shown once the user has answered. */
export function checkThanks(answer: SiteCheckAnswer): string {
  return answer === 'stillThere'
    ? "Thanks. The grounds team will see it's still there."
    : 'Thanks. Once others agree, it shows as likely fixed.';
}
