/** Swift: `enum CareCondition: String, CaseIterable { case dry, wilting, deadBranches, damaged }` */
export type CareCondition = 'dry' | 'wilting' | 'deadBranches' | 'damaged';

/** Swift: `enum CareReportStatus { case sent, received, resolved }` */
export type CareReportStatus = 'sent' | 'received' | 'resolved';

/** A report that a plant needs care, sent to the campus grounds team. Swift: `struct CareReport: Identifiable`. */
export interface CareReport {
  id: string;
  speciesId: string;
  place: string;
  conditions: CareCondition[];
  /** What the student typed, in their own words; "" when they only picked conditions. */
  note: string;
  /** Who the report goes to, e.g. "UC Berkeley Facilities Services · Grounds". */
  recipient: string;
  status: CareReportStatus;
  reportedAgo: string;
}

/**
 * Where the care card is. `suggested`: the app spotted signs of trouble and the student only has to approve.
 * Swift: `enum CareReportStep { case idle, suggested, choosing, sent }`
 */
export type CareReportStep = 'idle' | 'suggested' | 'choosing' | 'sent';
