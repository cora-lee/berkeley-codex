import type { PlantGlyph } from './Species';

export interface User {
  id: string;
  handle: string;
  joined: string;
  hometown: string;
  avatarGlyph: PlantGlyph;
}
