import type { AssetName } from '../ui/assets';
import type { PlantGlyph } from './Species';

export interface User {
  id: string;
  handle: string;
  joined: string;
  hometown: string;
  avatarGlyph: PlantGlyph;
  /** Profile photo the user picked. Falls back to the plant glyph when absent. */
  avatarPhoto?: AssetName;
}
