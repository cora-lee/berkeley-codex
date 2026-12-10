import type { SunsetEvening, SunsetPhase, SunsetPhoto } from '../models/Sunset';
import { sunTimes } from './seasonalityData';
import { calendarDay, formatClock, isoDateFor, MINUTES_IN_DAY, minutesOf, wrapDay } from './demoTimeline';
import { sunsetPhotoSeeds, type SunsetPhotoSeed } from './sunsetData';

/**
 * The daily sunset: one account, `sunset`, that everyone posts to together each evening.
 * A reminder goes out shortly before sunset and posting stays open through the afterglow, until the next full hour.
 * Swift: a `SunsetService` the feed and the sunset profile share.
 */

/** The account's handle in the feed, like `oski` or `hummingbird_sage`. */
export const SUNSET_HANDLE = 'sunset';

/** The reminder goes out this long before sunset, and posting opens with it. */
export const SUNSET_REMINDER_LEAD_MINUTES = 15;

/** The afterglow lasts this long after the sun is down. Posting closes at the first full hour after it. */
export const SUNSET_AFTERGLOW_MINUTES = 30;

/** Each sample evening has between this many photos … */
const MIN_PHOTOS_PER_EVENING = 4;
/** … and this many more at most. */
const EXTRA_PHOTOS_PER_EVENING = 3;
/** Sample posts arrive this often through the live window. */
const SAMPLE_POST_INTERVAL_MINUTES = 6;

/** Berkeley sunset for the day, local "16:52". NATIVE: WeatherKit `SunEvents.sunset` for campus, per day. */
export function sunsetTimeOn(dayOfYear: number): string {
  return sunTimes(calendarDay(dayOfYear).month).sunset;
}

/** When the afterglow ends, as a minute of the day: 4:52 pm sunset → 5:22 pm. */
export function afterglowEndsAt(sunsetTime: string): number {
  return minutesOf(sunsetTime) + SUNSET_AFTERGLOW_MINUTES;
}

/** When posting closes: the first full hour after the afterglow, so the deadline is easy to remember (5:22 → 6 pm). */
export function postingClosesAt(sunsetTime: string): number {
  return Math.ceil(afterglowEndsAt(sunsetTime) / 60) * 60;
}

/** The posting deadline as it's said: "6 pm", or "6:30 pm" if it ever falls off the hour. */
export function formatPostingDeadline(sunsetTime: string): string {
  return formatClock(postingClosesAt(sunsetTime)).replace(':00', '');
}

export function sunsetPhaseAt(minuteOfDay: number, sunsetTime: string): SunsetPhase {
  const sunset = minutesOf(sunsetTime);
  if (minuteOfDay < sunset - SUNSET_REMINDER_LEAD_MINUTES) return 'upcoming';
  if (minuteOfDay < postingClosesAt(sunsetTime)) return 'live';
  return 'over';
}

/** Outside the posting window the sunset post sits this far down the feed, after this many posts. */
const SUNSET_POSTS_BEFORE_WHEN_QUIET = 3;

/**
 * How many feed posts come before the sunset post. It leads the feed only while posting is open (and not held by
 * a weather alert); the rest of the day it's one post among the others.
 */
export function postsBeforeSunset(phase: SunsetPhase, isHeld: boolean, postCount: number): number {
  return phase === 'live' && !isHeld ? 0 : Math.min(SUNSET_POSTS_BEFORE_WHEN_QUIET, postCount);
}

/** "16:52" → "4:52 pm". */
export function formatSunsetTime(sunsetTime: string): string {
  return formatClock(minutesOf(sunsetTime));
}

/**
 * The banner's headline while posting is open, counting down to sunset, then through the afterglow:
 * "Sunset in 12 min", "The sun is setting now", "Sunset until 5:22 pm", then "Sunset is over" until posting closes.
 */
export function sunsetCountdownLine(minuteOfDay: number, sunsetTime: string): string {
  const minutesLeft = minutesOf(sunsetTime) - minuteOfDay;
  if (minutesLeft > 1) return `Sunset in ${minutesLeft} min`;
  if (minutesLeft >= -1) return 'The sun is setting now';
  const afterglowEnd = afterglowEndsAt(sunsetTime);
  return minuteOfDay <= afterglowEnd ? `Sunset until ${formatClock(afterglowEnd)}` : 'Sunset is over';
}

/** When the reminder goes out, "4:37 pm". */
export function formatReminderTime(sunsetTime: string): string {
  return formatClock(minutesOf(sunsetTime) - SUNSET_REMINDER_LEAD_MINUTES);
}

/**
 * The sample photos other people post to an evening, with the minute each comes in.
 * Steady per day, so the same evening always shows the same people, and different evenings differ.
 */
function samplePhotos(dayOfYear: number, seeds: SunsetPhotoSeed[]): SunsetPhoto[] {
  const day = wrapDay(dayOfYear);
  const count = Math.min(seeds.length, MIN_PHOTOS_PER_EVENING + (day % (EXTRA_PHOTOS_PER_EVENING + 1)));
  const start = (day * 5) % seeds.length;
  const eveningDate = isoDateFor(day);
  return Array.from({ length: count }, (_, i) => i).flatMap((i): SunsetPhoto[] => {
    const seed = seeds[(start + i) % seeds.length];
    if (!seed) return [];
    return [
      {
        ...seed,
        id: `${seed.id}-${eveningDate}`,
        eveningDate,
        minutesFromSunset: -SUNSET_REMINDER_LEAD_MINUTES + 5 + i * SAMPLE_POST_INTERVAL_MINUTES,
      },
    ];
  });
}

/**
 * An evening as it stands at `minuteOfDay` on that day: sample posts that have come in by then, plus the
 * student's own. Pass `MINUTES_IN_DAY` for an evening that is over.
 */
export function sunsetEvening(dayOfYear: number, minuteOfDay: number, ownPhotos: SunsetPhoto[]): SunsetEvening {
  const day = wrapDay(dayOfYear);
  const date = isoDateFor(day);
  const sunsetTime = sunsetTimeOn(day);
  const minutesFromSunset = minuteOfDay - minutesOf(sunsetTime);
  const photos = [
    ...samplePhotos(day, sunsetPhotoSeeds).filter((p) => p.minutesFromSunset <= minutesFromSunset),
    ...ownPhotos.filter((p) => p.eveningDate === date),
  ].sort((a, b) => a.minutesFromSunset - b.minutesFromSunset);
  return { id: `sunset-${date}`, date, sunsetTime, phase: sunsetPhaseAt(minuteOfDay, sunsetTime), photos };
}

/**
 * The evening the feed leads with: tonight's once the reminder has gone out, last night's before that.
 * `tonight` is always today's, for the "Tonight's sunset is at …" line.
 */
export function featuredSunset(
  dayOfYear: number,
  minuteOfDay: number,
  ownPhotos: SunsetPhoto[],
): { tonight: SunsetEvening; featured: SunsetEvening } {
  const tonight = sunsetEvening(dayOfYear, minuteOfDay, ownPhotos);
  const featured = tonight.phase === 'upcoming' ? sunsetEvening(dayOfYear - 1, MINUTES_IN_DAY, ownPhotos) : tonight;
  return { tonight, featured };
}

/**
 * The student's photo, posted to the evening of `dayOfYear` at `minuteOfDay`.
 * NATIVE: `place` comes from `CLLocationManager` + reverse geocoding; the prototype uses the camera's fixed spot.
 */
export function makeOwnSunsetPhoto(input: {
  id: string;
  url: string;
  authorHandle: string;
  place: string;
  dayOfYear: number;
  minuteOfDay: number;
}): SunsetPhoto {
  return {
    id: input.id,
    authorHandle: input.authorHandle,
    place: input.place,
    photo: { kind: 'remote', url: input.url, credit: 'Your photo' },
    eveningDate: isoDateFor(input.dayOfYear),
    minutesFromSunset: input.minuteOfDay - minutesOf(sunsetTimeOn(input.dayOfYear)),
  };
}

/** Whether the student has already posted to the evening on `date`. One photo each, like everyone else. */
export function hasPostedOn(date: string, ownPhotos: SunsetPhoto[]): boolean {
  return ownPhotos.some((p) => p.eveningDate === date);
}

/** Everyone who has posted a sunset: the sample photographers and the student once they post. */
export function sunsetContributors(ownPhotos: SunsetPhoto[]): string[] {
  return [...new Set([...sunsetPhotoSeeds.map((p) => p.authorHandle), ...ownPhotos.map((p) => p.authorHandle)])];
}

/** "1 person", "6 people". */
export function formatPeopleCount(count: number): string {
  return `${count} ${count === 1 ? 'person' : 'people'}`;
}
