import type { CampusSeason, DayPhase } from '../models/Seasonality';
import type { ColorToken } from './tokens';

/** Cell colour per campus season on the presenter's year slider. Swift: `extension CampusSeason { var tint: Color }`. */
export const campusSeasonTint: Record<CampusSeason, ColorToken> = {
  rainySeason: 'campusRainySeason',
  wildflowerSeason: 'campusWildflowerSeason',
  drySeason: 'campusDrySeason',
  firstRains: 'campusFirstRains',
};

/** Cell colour per hour on the presenter's time slider. Swift: `extension DayPhase { var tint: Color }`. */
export const dayPhaseTint: Record<DayPhase, ColorToken> = {
  night: 'timeNight',
  dawn: 'timeTwilight',
  day: 'timeDay',
  dusk: 'timeTwilight',
};
