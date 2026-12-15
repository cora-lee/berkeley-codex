import type { Kingdom } from './Animal';

/** 1 = January … 12 = December. Swift: `Int` from `Calendar.current.component(.month, from:)`. */
export type MonthNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/**
 * The Bay Area's own calendar: wet and dry, not four temperate seasons.
 * Swift: `enum CampusSeason: CaseIterable { case firstRains, rainySeason, wildflowerSeason, drySeason }`.
 */
export type CampusSeason = 'firstRains' | 'rainySeason' | 'wildflowerSeason' | 'drySeason';

/** Something a plant or animal visibly does at a time of year. Swift: `enum SeasonalPhase: String`. */
export type SeasonalPhase =
  // Plants
  | 'blooming'
  | 'fruiting'
  | 'leafColor'
  | 'leafless'
  | 'cones'
  // Animals
  | 'present'
  | 'nesting'
  | 'withYoung'
  | 'courting'
  | 'calling'
  | 'flocking'
  | 'caching'
  | 'passingThrough';

/** One phase and the months it covers. Months wrap around the new year (e.g. 12, 1, 2). Swift: `struct SeasonalWindow: Identifiable`. */
export interface SeasonalWindow {
  id: string;
  phase: SeasonalPhase;
  months: MonthNumber[];
  /** What to look for, e.g. "Pink-white bells". */
  detail: string;
}

/** Swift: `enum AnimalPresence { case resident, winterVisitor, summerVisitor, passage }` */
export type AnimalPresence = 'resident' | 'winterVisitor' | 'summerVisitor' | 'passage';

/** When in the day something is easiest to see. Swift: `enum ActivityPattern`. */
export type ActivityPattern = 'allDay' | 'diurnal' | 'crepuscular' | 'nocturnal';

/** Weather that brings something out (or, for sunshine, opens it up). Swift: `enum WildlifeCue`. */
export type WildlifeCue = 'afterRain' | 'sunshine' | 'fog';

/** The seasonal record for one codex entry, plant or animal. Swift: `struct Seasonality: Identifiable`. */
export interface Seasonality {
  /** The species or animal id this describes. */
  id: string;
  kingdom: Kingdom;
  presence: AnimalPresence;
  activity: ActivityPattern;
  cues: WildlifeCue[];
  windows: SeasonalWindow[];
}

/** Swift: `enum SkyCondition` (WeatherKit `WeatherCondition`, reduced to what matters for wildlife). */
export type SkyCondition = 'clear' | 'cloudy' | 'fog' | 'drizzle' | 'rain';

/** Swift: `enum DayPhase`, from WeatherKit `SunEvents`. */
export type DayPhase = 'dawn' | 'day' | 'dusk' | 'night';

/** Weather and daylight on campus right now. Swift: `struct CampusConditions`, built from WeatherKit. */
export interface CampusConditions {
  /** ISO date, e.g. "2026-12-07". */
  date: string;
  sky: SkyCondition;
  temperatureF: number;
  /** Null when it has not rained in the past week. */
  hoursSinceRain: number | null;
  /** 24-hour local time, e.g. "07:16". */
  sunrise: string;
  sunset: string;
  dayPhase: DayPhase;
}

/** What the sky over campus looks like right now, for the feed's pixel scene. Swift: `struct TodaySky`. */
export interface TodaySky {
  sky: SkyCondition;
  dayPhase: DayPhase;
  season: CampusSeason;
}

/** Where a window stands this month. Swift: `enum SeasonalStatus`. */
export type SeasonalStatus = 'starting' | 'peak' | 'ending' | 'offSeason';

/** Why something is worth looking for right now. Swift: `enum SeasonalBoost`. */
export type SeasonalBoost = 'afterRain' | 'sunshine' | 'fog' | 'atDawn' | 'atDusk' | 'atNight';

/** One thing that is out on campus now, ranked. Swift: `struct OutNowItem: Identifiable`. */
export interface OutNowItem {
  id: string;
  kingdom: Kingdom;
  targetId: string;
  name: string;
  window: SeasonalWindow;
  status: SeasonalStatus;
  boost: SeasonalBoost | null;
  isCollected: boolean;
  score: number;
}
