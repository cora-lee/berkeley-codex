/** Swift: `enum PlantGlyph: String { case oak, redwood, palm, sage, poppy, oval, ... }` */
export type PlantGlyph = 'oak' | 'redwood' | 'palm' | 'sage' | 'poppy' | 'oval'
  | 'maple' | 'berry' | 'ginkgo' | 'iris' | 'lilac' | 'yarrow' | 'redbud' | 'manzanita' | 'eucalyptus' | 'fuchsia'
  // Fungi, mosses, lichens, ferns and slime mold, filed in the plant collection (art from scripts/build-plant-stitches.mjs).
  | 'amanita' | 'deathcap' | 'shaggymane' | 'turkeytail' | 'sulphurshelf' | 'moss' | 'treemoss'
  | 'lacelichen' | 'sunburst' | 'greenshield' | 'swordfern' | 'maidenhair' | 'slimemold';

/**
 * What kind of organism a plant-collection entry really is. Mushrooms, lichens and slime molds aren't plants,
 * but the codex files them with the plants (as it files Oski with the animals).
 * Swift: `enum SpeciesGroup { case plant, fern, moss, lichen, fungus, slimeMold }`
 */
export type SpeciesGroup = 'plant' | 'fern' | 'moss' | 'lichen' | 'fungus' | 'slimeMold';

/** Swift: `enum NativeStatus` */
export type NativeStatus = 'endemic' | 'native' | 'introduced';

export interface Species {
  id: string;
  /** Codex number, 1-based. Displayed as #001. */
  number: number;
  commonName: string;
  scientificName: string;
  family: string;
  nativeStatus: NativeStatus;
  blooms: string;
  fieldNote: string;
  glyph: PlantGlyph;
  isRare: boolean;
  group: SpeciesGroup;
}
