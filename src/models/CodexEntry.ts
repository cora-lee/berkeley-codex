/** Swift: `enum CollectionStatus { case collected, undiscovered }` */
export type CollectionStatus = 'collected' | 'undiscovered';

export interface CodexEntry {
  id: string;
  speciesId: string;
  status: CollectionStatus;
  /** Where the user found it, e.g. "Memorial Glade". Undefined until collected. */
  foundAt?: string;
  /** Human readable, e.g. "Oct 12" or "now". Undefined until collected. */
  foundOn?: string;
}

/** Swift: `enum CodexSort { case numberAscending, numberDescending, name }` */
export type CodexSort = 'numberAscending' | 'numberDescending' | 'name';

export interface CodexProgress {
  collectedCount: number;
  totalCount: number;
  postCount: number;
  rareCount: number;
  /** 0…1 */
  fraction: number;
}

/**
 * The tabs on the user's profile (My Fawns): the two collections, the maintenance requests they sent, and the events they're going to.
 * Swift: `enum ProfileSection: String, CaseIterable { case plants, animals, maintenance, events }`
 */
export type ProfileSection = 'plants' | 'animals' | 'maintenance' | 'events';
