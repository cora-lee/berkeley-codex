import type { CareCondition, CareReport } from '../models/CareReport';

/** Campus grounds are maintained by Facilities Services. Native: the backend forwards the report as a work request. */
export const CARE_RECIPIENT = 'UC Berkeley Facilities Services · Grounds';

export const careConditions: { id: CareCondition; label: string }[] = [
  { id: 'dry', label: 'Dry soil' },
  { id: 'wilting', label: 'Wilting' },
  { id: 'deadBranches', label: 'Dead branches' },
  { id: 'damaged', label: 'Damaged' },
];

export function toggledCondition(selected: CareCondition[], condition: CareCondition): CareCondition[] {
  return selected.includes(condition) ? selected.filter((c) => c !== condition) : [...selected, condition];
}

export function makeCareReport(id: string, speciesId: string, place: string, conditions: CareCondition[], note: string): CareReport {
  return { id, speciesId, place, conditions, note: note.trim(), recipient: CARE_RECIPIENT, status: 'sent', reportedAgo: 'now' };
}

/** e.g. "#CR-0042" */
export function formatCareReference(count: number): string {
  return `#CR-${String(count).padStart(4, '0')}`;
}

export function formatConditions(conditions: CareCondition[]): string {
  return careConditions.filter((c) => conditions.includes(c.id)).map((c) => c.label).join(' · ');
}

/** A care report's title: the conditions picked, or what the student typed when they picked none. */
export function formatCareTitle(conditions: CareCondition[], note: string): string {
  return formatConditions(conditions) || note.trim() || 'Needs care';
}
