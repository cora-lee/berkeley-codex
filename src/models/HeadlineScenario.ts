import type { Kingdom } from './Animal';
import type { CampusSeason, DayPhase, SeasonalBoost, SeasonalPhase, SeasonalStatus, SkyCondition } from './Seasonality';

/** Rough feel of the air, from the temperature. Swift: `enum TemperatureBand`. */
export type TemperatureBand = 'cold' | 'cool' | 'mild' | 'warm';

/**
 * The weather and calendar a scenario applies to. Every field left out matches anything.
 * Swift: `struct ScenarioConditions` with optional `Set`s.
 */
export interface ScenarioWhen {
  sky?: SkyCondition[];
  dayPhase?: DayPhase[];
  season?: CampusSeason[];
  /** True: raining now or rained in the past day. False: dry for over a day. */
  rainedRecently?: boolean;
  temperature?: TemperatureBand[];
}

/**
 * Which out-now items can fill `{names}`. The scenario only applies when at least one item matches.
 * Swift: `struct NameSlot`.
 */
export interface NameSlot {
  kingdom?: Kingdom;
  /** Only items the weather or hour is bringing out for this reason. */
  boost?: SeasonalBoost;
  phase?: SeasonalPhase[];
  status?: SeasonalStatus;
  /** How many names to join with "or". Defaults to 2. Use 1 when the line needs a singular verb. */
  count?: 1 | 2;
}

/**
 * One line of encouragement for the top of the feed. Swift: `struct HeadlineScenario: Identifiable`.
 * `line` may use `{names}` (needs `names`) and `{season}` ("rainy season").
 */
export interface HeadlineScenario {
  id: string;
  when: ScenarioWhen;
  names?: NameSlot;
  line: string;
}
