import type { CampusConditions, CampusSeason, DayPhase, MonthNumber, SkyCondition } from '../models/Seasonality';
import type { DemoTimeline } from '../models/DemoTimeline';
import type { Post } from '../models/Post';
import { demoConditions, sunTimes } from './seasonalityData';
import { MONTHS } from './seasonality';

/**
 * PROTOTYPE ONLY: turns the presenter's year and time sliders into campus conditions and a feed.
 * Native: `Date.now` and WeatherKit, with a `#if DEBUG` override that does what this file does.
 */

export const DAYS_IN_YEAR = 365;
export const MINUTES_IN_DAY = 1440;
/** The time slider moves in steps this long. */
export const MINUTE_STEP = 5;
/** The feed shows photos taken this many days before the presented date, in any year. */
export const FEED_WINDOW_DAYS = 42;
/** Posts the feed shows at most. */
export const FEED_LIMIT = 16;
/** Posts per plant or animal within that window, so the feed stays varied. */
const FEED_POSTS_PER_SPECIES = 2;

const DEMO_YEAR = 2026;

const MONTH_LENGTH: Record<MonthNumber, number> = {
  1: 31, 2: 28, 3: 31, 4: 30, 5: 31, 6: 30, 7: 31, 8: 31, 9: 30, 10: 31, 11: 30, 12: 31,
};

/** What Berkeley weather usually looks like that month. December matches the feed's sample day. */
const TYPICAL_WEATHER: Record<MonthNumber, { sky: SkyCondition; rainedRecently: boolean }> = {
  1: { sky: 'rain', rainedRecently: true },
  2: { sky: 'drizzle', rainedRecently: true },
  3: { sky: 'cloudy', rainedRecently: true },
  4: { sky: 'clear', rainedRecently: false },
  5: { sky: 'clear', rainedRecently: false },
  6: { sky: 'fog', rainedRecently: false },
  7: { sky: 'fog', rainedRecently: false },
  8: { sky: 'fog', rainedRecently: false },
  9: { sky: 'clear', rainedRecently: false },
  10: { sky: 'clear', rainedRecently: false },
  11: { sky: 'cloudy', rainedRecently: true },
  12: { sky: 'drizzle', rainedRecently: true },
};

/** The campus seasons in calendar order, as the presenter's season picker lists them. */
export const CAMPUS_SEASONS: CampusSeason[] = ['rainySeason', 'wildflowerSeason', 'drySeason', 'firstRains'];

/** Where the season picker jumps: the heart of each season, so its plants and animals are out. */
const SEASON_HEART: Record<CampusSeason, { month: MonthNumber; day: number }> = {
  rainySeason: { month: 1, day: 15 },
  wildflowerSeason: { month: 4, day: 15 },
  drySeason: { month: 8, day: 1 },
  firstRains: { month: 11, day: 1 },
};

/* ---------- calendar ---------- */

export function wrapDay(dayOfYear: number): number {
  return ((Math.round(dayOfYear) % DAYS_IN_YEAR) + DAYS_IN_YEAR) % DAYS_IN_YEAR;
}

export function calendarDay(dayOfYear: number): { month: MonthNumber; day: number } {
  let rest = wrapDay(dayOfYear);
  for (const month of MONTHS) {
    if (rest < MONTH_LENGTH[month]) return { month, day: rest + 1 };
    rest -= MONTH_LENGTH[month];
  }
  return { month: 12, day: 31 };
}

export function dayOfYearFor(month: MonthNumber, day: number): number {
  const before = MONTHS.filter((m) => m < month).reduce((sum, m) => sum + MONTH_LENGTH[m], 0);
  return before + Math.min(Math.max(day, 1), MONTH_LENGTH[month]) - 1;
}

/** "2023-11-24" → its day of the year, ignoring the year (February 29 counts as the 28th). */
export function dayOfYearOf(isoDate: string): number {
  return dayOfYearFor(Number(isoDate.slice(5, 7)) as MonthNumber, Number(isoDate.slice(8, 10)));
}

export function isoDateFor(dayOfYear: number): string {
  const { month, day } = calendarDay(dayOfYear);
  return `${DEMO_YEAR}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function seasonHeartDay(season: CampusSeason): number {
  const { month, day } = SEASON_HEART[season];
  return dayOfYearFor(month, day);
}

/** The local calendar day, ISO "2026-12-07". Swift: `Date.now.formatted(.iso8601.year().month().day())`. */
export function localIsoDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** The presenter's starting point: the real date and time, with typical weather. */
export function timelineForNow(now: Date): DemoTimeline {
  const minute = now.getHours() * 60 + now.getMinutes();
  return {
    dayOfYear: dayOfYearFor((now.getMonth() + 1) as MonthNumber, now.getDate()),
    minuteOfDay: Math.round(minute / MINUTE_STEP) * MINUTE_STEP % MINUTES_IN_DAY,
    weather: 'typical',
  };
}

/* ---------- slider positions ---------- */

/**
 * The year slider is twelve equal month cells, so a day's position is its month cell plus how far into the month it is.
 * Returns 0…1.
 */
export function yearPosition(dayOfYear: number): number {
  const { month, day } = calendarDay(dayOfYear);
  return (month - 1 + (day - 1) / MONTH_LENGTH[month]) / 12;
}

export function dayOfYearAt(position: number): number {
  const scaled = Math.min(Math.max(position, 0), 0.99999) * 12;
  const month = (Math.floor(scaled) + 1) as MonthNumber;
  // A hair of slack so a day's own position maps back to that day despite float rounding.
  return dayOfYearFor(month, Math.floor((scaled % 1) * MONTH_LENGTH[month] + 1e-6) + 1);
}

export function timePosition(minuteOfDay: number): number {
  return minuteOfDay / MINUTES_IN_DAY;
}

export function minuteAt(position: number): number {
  const minute = Math.round((Math.min(Math.max(position, 0), 1) * MINUTES_IN_DAY) / MINUTE_STEP) * MINUTE_STEP;
  return Math.min(minute, MINUTES_IN_DAY - MINUTE_STEP);
}

/* ---------- conditions ---------- */

/** "16:52" → 1012. */
export function minutesOf(time: string): number {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

/** Dawn and dusk run from 45 minutes of darkness to an hour of light either side of sunrise and sunset. */
export function dayPhaseAt(minuteOfDay: number, month: MonthNumber): DayPhase {
  const { sunrise, sunset } = sunTimes(month);
  const rise = minutesOf(sunrise);
  const set = minutesOf(sunset);
  if (minuteOfDay >= rise - 45 && minuteOfDay < rise + 60) return 'dawn';
  if (minuteOfDay >= set - 60 && minuteOfDay < set + 45) return 'dusk';
  if (minuteOfDay >= rise + 60 && minuteOfDay < set - 60) return 'day';
  return 'night';
}

export function skyFor(timeline: DemoTimeline): SkyCondition {
  return timeline.weather === 'typical' ? TYPICAL_WEATHER[calendarDay(timeline.dayOfYear).month].sky : timeline.weather;
}

export function timelineConditions(timeline: DemoTimeline): CampusConditions {
  const { month } = calendarDay(timeline.dayOfYear);
  const conditions = demoConditions({
    month,
    sky: skyFor(timeline),
    rainedRecently: TYPICAL_WEATHER[month].rainedRecently,
    dayPhase: dayPhaseAt(timeline.minuteOfDay, month),
  });
  return { ...conditions, date: isoDateFor(timeline.dayOfYear) };
}

/** One colour cell per hour on the time slider. Swift: `struct HourCell: Identifiable`. */
export interface HourCell {
  id: string;
  phase: DayPhase;
}

export function hourCells(month: MonthNumber): HourCell[] {
  return Array.from({ length: 24 }, (_, hour) => ({ id: `hour-${hour}`, phase: dayPhaseAt(hour * 60 + 30, month) }));
}

/* ---------- formatting ---------- */

/** "2:50 pm". Swift: `Date.FormatStyle().hour().minute()`. */
export function formatClock(minuteOfDay: number): string {
  const hours = Math.floor(minuteOfDay / 60);
  const minutes = minuteOfDay % 60;
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'am' : 'pm'}`;
}

/** "07:16" → "7:16 am". */
export function formatSunTime(time: string): string {
  return formatClock(minutesOf(time));
}

/* ---------- feed ---------- */

/** A post as the presented date sees it. Swift: `struct DemoFeedPost: Identifiable`. */
export interface DemoFeedPost {
  post: Post;
  /** Days between the photo and the presented date, ignoring the year. */
  daysAgo: number;
}

/**
 * The feed on the presented date: photos taken in the weeks before it, from any year, newest first.
 * Posts keep their array order on ties, so the hand-written posts lead on their own day.
 */
export function demoFeed(posts: Post[], dayOfYear: number, limit: number): DemoFeedPost[] {
  const perSpecies = new Map<string, number>();
  return posts
    .map((post) => ({ post, daysAgo: wrapDay(dayOfYear - dayOfYearOf(post.observedOn)) }))
    .filter(({ daysAgo }) => daysAgo < FEED_WINDOW_DAYS)
    .sort((a, b) => a.daysAgo - b.daysAgo)
    .filter(({ post }) => {
      const count = perSpecies.get(post.subjectId) ?? 0;
      perSpecies.set(post.subjectId, count + 1);
      return count < FEED_POSTS_PER_SPECIES;
    })
    .slice(0, limit);
}

/**
 * "3d", "2w". A post really made today keeps its own "2h"; any other same-day photo reads "today".
 * `realToday` is the actual date, ISO.
 */
export function demoPostedAgo({ post, daysAgo }: DemoFeedPost, realToday: string): string {
  if (daysAgo === 0) return post.observedOn === realToday ? post.postedAgo : 'today';
  if (daysAgo < 7) return `${daysAgo}d`;
  return `${Math.round(daysAgo / 7)}w`;
}
