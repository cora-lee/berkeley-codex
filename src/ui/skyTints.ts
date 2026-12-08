import type { SkyCondition } from '../models/Seasonality';
import type { ColorToken } from './tokens';

/** Card wash per sky (EXPLORATION). Swift: `extension SkyCondition { var wash: Color }`. */
export const skyTint: Record<SkyCondition, ColorToken> = {
  clear: 'skyClear',
  cloudy: 'skyCloudy',
  fog: 'skyFog',
  drizzle: 'skyWet',
  rain: 'skyWet',
};
