import type { Kingdom } from './Animal';
import type { NativeStatus, SpeciesGroup } from './Species';

/** One thread colour in a stitch pattern. Swift: `struct StitchThread`. */
export interface StitchThread {
  /** The single character that marks this thread in `StitchPattern.rows`. */
  key: string;
  /** `#RRGGBB` */
  hex: string;
}

/**
 * A cross-stitch illustration as a grid of cells, one character per cell; "." is bare cloth.
 * Swift: `struct StitchPattern { let cols: Int; let rows: [String]; let threads: [StitchThread] }`.
 */
export interface StitchPattern {
  cols: number;
  rows: string[];
  threads: StitchThread[];
}

/** One stitch illustration in the codex art set, shared by every species with its glyph. Swift: `struct CodexIllustration: Identifiable`. */
export interface CodexIllustration {
  /** e.g. `plant-oak`, `animal-raccoon`. */
  id: string;
  kingdom: Kingdom;
  /** The `PlantGlyph` / `AnimalGlyph` raw value, e.g. `oak`. */
  glyph: string;
  /** Display name: the glyph for shared art ("Oak"), the species for art only one entry uses ("Steller's Jay"). */
  title: string;
  /** File in `public/assets`, e.g. `stitch-plant-oak.svg`. */
  fileName: string;
  /** Xcode asset name, e.g. `stitchPlantOak` (matches `src/ui/assets.ts`). */
  assetName: string;
  /** Codex entries drawn with this illustration. */
  usedByIds: string[];
}

/** A codex entry (plant or animal) as listed on the full codex page. Swift: `struct CodexListing: Identifiable`. */
export interface CodexListing {
  id: string;
  kingdom: Kingdom;
  number: number;
  /** "#001". Plants and animals are numbered separately. */
  numberLabel: string;
  commonName: string;
  scientificName: string;
  /** Plant family; null for animals, which the codex doesn't group by family. */
  family: string | null;
  /** What a plant-collection entry really is (fungus, lichen…); null for animals. */
  group: SpeciesGroup | null;
  nativeStatus: NativeStatus;
  isRare: boolean;
  /** Null when the entry has no stitch art yet. */
  illustrationId: string | null;
}
