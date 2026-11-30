/** Swift: `enum Season: String, CaseIterable { case spring, summer, fall, winter }` */
export type Season = 'spring' | 'summer' | 'fall' | 'winter';

/** Creative Commons licence of a community photo. Swift: `enum PhotoLicense: String` */
export type PhotoLicense = 'cc0' | 'cc-by' | 'cc-by-nc' | 'cc-by-sa' | 'cc-by-nc-sa';

/**
 * A photo someone took of this plant around Berkeley, from iNaturalist.
 * Swift: `struct CommunityPhoto: Identifiable`.
 */
export interface CommunityPhoto {
  id: string;
  speciesId: string;
  season: Season;
  /** ISO date, e.g. "2026-11-24". */
  observedOn: string;
  /** iNaturalist login. */
  observerHandle: string;
  /** Display name, or the login when none is set. */
  observerName: string;
  place: string;
  /** iNaturalist photo id; the file lives in iNaturalist's open-data bucket. */
  photoId: number;
  license: PhotoLicense;
  observationId: number;
}

/** Cal-IPC Inventory rating. Swift: `enum InvasiveRating: String` */
export type InvasiveRating = 'high' | 'moderate' | 'limited';

export interface InvasiveStatus {
  rating: InvasiveRating;
  /** What it does to California wildlands. */
  impact: string;
  /** What a student should do when they find it. */
  action: string;
}

/** Everything the detail screen shows beyond the codex entry. Swift: `struct PlantGuide`. */
export interface PlantGuide {
  speciesId: string;
  inaturalistTaxonId: number;
  /** Short encyclopedia summary (Wikipedia via iNaturalist, CC BY-SA). */
  summary: string;
  invasive: InvasiveStatus | null;
  photos: CommunityPhoto[];
}
