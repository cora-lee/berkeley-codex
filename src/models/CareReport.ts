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
  /** Who the report goes to, e.g. "UC Berkeley Facilities Services · Grounds". */
  recipient: string;
  status: CareReportStatus;
  reportedAgo: string;
}

/** Swift: `enum CareReportStep { case idle, choosing, sent }` */
export type CareReportStep = 'idle' | 'choosing' | 'sent';
