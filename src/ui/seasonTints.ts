import type { SeasonalPhase } from '../models/Seasonality';
import type { ColorToken } from './tokens';

/** Ring and strip colour per seasonal phase (EXPLORATION). Swift: `extension SeasonalPhase { var tint: Color }`. */
export const phaseTint: Record<SeasonalPhase, ColorToken> = {
  blooming: 'seasonBloom',
  fruiting: 'seasonFruit',
  leafColor: 'seasonLeaf',
  leafless: 'tertiary',
  cones: 'seasonCones',
  present: 'seasonWildlife',
  nesting: 'seasonYoung',
  withYoung: 'seasonYoung',
  courting: 'seasonYoung',
  calling: 'seasonCalling',
  flocking: 'seasonWildlife',
  caching: 'seasonWildlife',
  passingThrough: 'seasonWildlife',
};
