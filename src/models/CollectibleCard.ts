import type { PhotoSource } from './Photo';
import type { PlantGlyph } from './Species';

/** Card colour family, like a trading card's type. Swift: `enum CardKind { case native, introduced, invasive }` */
export type CardKind = 'native' | 'introduced' | 'invasive';

/** Everything the collection card shows. Swift: `struct CollectibleCard: Identifiable`. */
export interface CollectibleCard {
  id: string;
  name: string;
  scientificName: string;
  numberTag: string;
  kind: CardKind;
  /** e.g. "CA NATIVE", "INVASIVE · HIGH" */
  kindLabel: string;
  isRare: boolean;
  photo: PhotoSource | null;
  glyph: PlantGlyph;
  fieldNote: string;
  /** e.g. "Memorial Glade · Oct 12" */
  foundLine: string;
}
