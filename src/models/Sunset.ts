import type { PhotoSource } from './Photo';

/**
 * Where tonight's sunset stands. `upcoming` until the reminder goes out, `live` from the reminder until posting
 * closes at the full hour after the afterglow (everyone posts together), `over` after that.
 * Swift: `enum SunsetPhase { case upcoming, live, over }`.
 */
export type SunsetPhase = 'upcoming' | 'live' | 'over';

/** One person's photo of an evening's sunset. Swift: `struct SunsetPhoto: Identifiable`. */
export interface SunsetPhoto {
  id: string;
  authorHandle: string;
  /** Where they stood, e.g. "Campanile Esplanade". */
  place: string;
  photo: PhotoSource;
  /** The evening it was posted to, ISO "2026-12-07". Swift: `Date`. */
  eveningDate: string;
  /** Minutes after sunset it was posted; negative before. Orders the evening's photos. */
  minutesFromSunset: number;
}

/**
 * One evening's sunset over campus: its time and everyone's photos of it, posted together.
 * The `sunset` account in the feed is made of these. Swift: `struct SunsetEvening: Identifiable`.
 */
export interface SunsetEvening {
  id: string;
  /** ISO "2026-12-07". */
  date: string;
  /** Local time, "16:52". */
  sunsetTime: string;
  phase: SunsetPhase;
  /** Posted so far, in the order they came in. */
  photos: SunsetPhoto[];
}
