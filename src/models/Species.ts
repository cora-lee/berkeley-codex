/** Swift: `enum PlantGlyph: String { case oak, redwood, palm, sage, poppy, oval }` */
export type PlantGlyph = 'oak' | 'redwood' | 'palm' | 'sage' | 'poppy' | 'oval'
  | 'maple' | 'berry' | 'ginkgo' | 'iris' | 'lilac' | 'yarrow' | 'redbud' | 'manzanita' | 'eucalyptus' | 'fuchsia';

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
}
