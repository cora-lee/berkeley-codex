import type { PhotoSource } from './Photo';
import type { AssetName } from '../ui/assets';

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
  /**
   * How the photo sits in the window. `fit` shows the whole photo over a blurred copy of itself, so an animal
   * that isn't centred never gets cropped out; `fill` crops to the window. Swift: `ContentMode`.
   */
  photoContentMode: 'fit' | 'fill';
  /** Stitch art shown when there is no photo, drawn at `artWidth` points wide. */
  art: AssetName;
  artWidth: number;
  fieldNote: string;
  /** e.g. "Memorial Glade · Oct 12" */
  foundLine: string;
}
