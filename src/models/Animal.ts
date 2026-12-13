import type { NativeStatus } from './Species';
import type { CollectionStatus } from './CodexEntry';
import type { GeoCoordinate } from './CampusMap';

/** Swift: `enum AnimalGlyph: String` — one stitch illustration each. */
export type AnimalGlyph = 'raccoon' | 'squirrel' | 'crow' | 'turkey' | 'deer' | 'hummingbird' | 'owl' | 'skunk' | 'bear'
  | 'graysquirrel' | 'stellersjay' | 'scrubjay' | 'mallard' | 'fencelizard' | 'junco' | 'opossum' | 'redtailedhawk'
  | 'coyote' | 'bananaslug' | 'towhee' | 'bluebird' | 'dove' | 'chorusfrog' | 'bushtit' | 'monarch' | 'screechowl'
  | 'coopershawk' | 'phoebe' | 'acornwoodpecker' | 'titmouse' | 'goldfinch' | 'starling' | 'sparrow' | 'pigeon'
  | 'alligatorlizard' | 'honeybee' | 'brushrabbit';

/** An animal in the campus codex. Swift: `struct Animal: Identifiable`. */
export interface Animal {
  id: string;
  /** Codex number within animals, 1-based. Displayed as A001. */
  number: number;
  commonName: string;
  scientificName: string;
  nativeStatus: NativeStatus;
  fieldNote: string;
  /** Null for animals without stitch art yet; they show as "?" until found. */
  glyph: AnimalGlyph | null;
  isRare: boolean;
}

/** Swift: `struct AnimalEntry: Identifiable` */
export interface AnimalEntry {
  id: string;
  animalId: string;
  status: CollectionStatus;
  foundAt?: string;
  foundOn?: string;
}

/** Swift: `enum Kingdom { case plants, animals }` */
export type Kingdom = 'plants' | 'animals';

/** Where someone pinned an animal. Swift: `struct AnimalSighting: Identifiable`. */
export interface AnimalSighting {
  id: string;
  animalId: string;
  place: string;
  coordinate: GeoCoordinate;
  spottedBy: string;
  spottedAgo: string;
}
