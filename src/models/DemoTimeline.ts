import type { SkyCondition } from './Seasonality';

/**
 * PROTOTYPE ONLY: the weather a presenter shows. `typical` follows the Berkeley climate for the date.
 * Swift: `enum DemoWeather { case typical, fixed(SkyCondition) }`.
 */
export type DemoWeather = 'typical' | SkyCondition;

/**
 * PROTOTYPE ONLY: the presenter's stand-in for "now", so a demo can move the feed through the year.
 * Native: `Date.now` plus WeatherKit, with this as a `#if DEBUG` override. Swift: `struct DemoTimeline`.
 */
export interface DemoTimeline {
  /** 0 = January 1 … 364 = December 31 (a non-leap year). */
  dayOfYear: number;
  /** 0 … 1439, local time. */
  minuteOfDay: number;
  weather: DemoWeather;
}

/**
 * PROTOTYPE ONLY: a sample weather alert the presenter can switch on, so a demo can show the app standing down.
 * Native: WeatherKit `weatherAlerts`, with this as a `#if DEBUG` override. Swift: `enum DemoAlert: CaseIterable`.
 */
export type DemoAlert = 'none' | 'floodWatch' | 'floodWarning' | 'floodEnded' | 'windWarning' | 'smokeWarning' | 'heatWatch';
