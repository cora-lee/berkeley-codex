import type { CareCondition, CareReport } from '../models/CareReport';

/** Campus grounds are maintained by Facilities Services. Native: the backend forwards the report as a work request. */
export const CARE_RECIPIENT = 'UC Berkeley Facilities Services · Grounds';

export const careConditions: { id: CareCondition; label: string }[] = [
  { id: 'dry', label: 'DRY SOIL' },
  { id: 'wilting', label: 'WILTING' },
  { id: 'deadBranches', label: 'DEAD BRANCHES' },
  { id: 'damaged', label: 'DAMAGED' },
];

export function toggledCondition(selected: CareCondition[], condition: CareCondition): CareCondition[] {
  return selected.includes(condition) ? selected.filter((c) => c !== condition) : [...selected, condition];
}

export function makeCareReport(id: string, speciesId: string, place: string, conditions: CareCondition[]): CareReport {
  return { id, speciesId, place, conditions, recipient: CARE_RECIPIENT, status: 'sent', reportedAgo: 'now' };
}

/** e.g. "#CR-0042" */
export function formatCareReference(count: number): string {
  return `#CR-${String(count).padStart(4, '0')}`;
}

export function formatConditions(conditions: CareCondition[]): string {
  return careConditions.filter((c) => conditions.includes(c.id)).map((c) => c.label).join(' · ');
}
