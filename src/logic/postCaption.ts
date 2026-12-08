import type { MonthNumber, SeasonalWindow, Seasonality } from '../models/Seasonality';
import { formatWindowRange, monthLong, nextWindow, windowBounds, windowStatus } from './seasonality';

// EXPLORATION: field-guide lines under a feed post, so the caption says something the header doesn't.
// Pure functions. Swift: a `PostFieldLines` struct built by a `FeedCaptionService`.

/**
 * How a post's caption reads.
 * - `authorVoice`: generated text sits after the poster's handle, as if they wrote it.
 * - `fieldLine`: the poster's own words only (if any), then the field-guide lines in secondary text.
 * Swift: `enum PostCaptionStyle`.
 */
export type PostCaptionStyle = 'authorVoice' | 'fieldLine';

export const postCaptionStyles: PostCaptionStyle[] = ['fieldLine', 'authorVoice'];

export const postCaptionStyleNames: Record<PostCaptionStyle, string> = {
  fieldLine: 'Field line',
  authorVoice: 'Author voice',
};

/** A plant tagged near the subject, with whether it's a problem plant. */
export interface NearbyPlant {
  name: string;
  isInvasive: boolean;
}

export interface PostFieldInput {
  seasonality: Seasonality | null;
  /** Month the photo was taken. */
  month: MonthNumber;
  nearby: NearbyPlant[];
  fieldNote: string;
}

/** Up to two lines: what the plant is doing, then who it grows with (or a fact). Swift: `struct PostFieldLines`. */
export interface PostFieldLines {
  season: string | null;
  context: string;
}

/** Bare branches aren't worth a caption. */
function isCaptionWorthy(window: SeasonalWindow): boolean {
  return window.phase !== 'leafless' && window.months.length < 12;
}

/** The window in progress that month, or the next to begin. */
function windowFor(seasonality: Seasonality, month: MonthNumber): SeasonalWindow | null {
  const windows = seasonality.windows.filter(isCaptionWorthy);
  const current = windows.find((w) => w.months.includes(month));
  if (current) return current;
  return nextWindow({ ...seasonality, windows }, month)?.window ?? windows[0] ?? null;
}

/** "Red berries · just starting", "Pointed acorns · last weeks", "Scarlet tubes · Aug – Oct". */
export function seasonLine(seasonality: Seasonality, month: MonthNumber): string | null {
  const window = windowFor(seasonality, month);
  if (!window) return null;
  switch (windowStatus(window, month)) {
    case 'starting':
      return `${window.detail} · just starting`;
    case 'ending':
      return `${window.detail} · last weeks`;
    case 'peak':
      return `${window.detail} · until ${monthLong(windowBounds(window).last)}`;
    case 'offSeason':
      return `${window.detail} · ${formatWindowRange(window)}`;
  }
}

function nameOf(plant: NearbyPlant): string {
  return plant.isInvasive ? `${plant.name} (invasive)` : plant.name;
}

/** "A", "A and B", "A, B and C". */
function listNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** "Growing with Coast Redwood and English Ivy (invasive)", or the species fact when nothing is tagged nearby. */
export function contextLine(nearby: NearbyPlant[], fieldNote: string): string {
  return nearby.length > 0 ? `Growing with ${listNames(nearby.map(nameOf))}` : fieldNote;
}

export function postFieldLines(input: PostFieldInput): PostFieldLines {
  return {
    season: input.seasonality ? seasonLine(input.seasonality, input.month) : null,
    context: contextLine(input.nearby, input.fieldNote),
  };
}

function nonEmpty(lines: PostFieldLines): string[] {
  return [lines.season, lines.context].filter((p): p is string => p !== null && p.length > 0);
}

/** The field lines run together as sentences, for the author-voice style. */
export function joinFieldLines(lines: PostFieldLines): string {
  return nonEmpty(lines)
    .map((p) => (/[.!?)]$/.test(p) ? p : `${p}.`))
    .join(' ');
}

/** What the card shows: text after the handle (null hides the handle row), then secondary lines. Swift: `struct PostCaptionLayout`. */
export interface PostCaptionLayout {
  caption: string | null;
  fieldLines: string[];
}

export function postCaptionLayout(style: PostCaptionStyle, authorCaption: string | null, lines: PostFieldLines): PostCaptionLayout {
  switch (style) {
    case 'authorVoice':
      return { caption: authorCaption ?? joinFieldLines(lines), fieldLines: [] };
    case 'fieldLine':
      return { caption: authorCaption, fieldLines: nonEmpty(lines) };
  }
}
