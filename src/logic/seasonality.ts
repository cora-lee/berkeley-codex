import type {
  CampusConditions,
  CampusSeason,
  MonthNumber,
  OutNowItem,
  SeasonalBoost,
  SeasonalPhase,
  SeasonalStatus,
  SeasonalWindow,
  Seasonality,
  SkyCondition,
} from '../models/Seasonality';

// EXPLORATION: what is in season, and how today's weather and light change what is worth looking for.
// Pure functions. Swift: a `Seasonality` extension plus a `SeasonalityService` struct.

export const MONTHS: MonthNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function monthShort(month: MonthNumber): string {
  return MONTH_SHORT[month - 1] ?? '';
}

export function monthLong(month: MonthNumber): string {
  return MONTH_LONG[month - 1] ?? '';
}

export function monthInitial(month: MonthNumber): string {
  return monthShort(month).slice(0, 1);
}

/** "2026-12-07" → 12 */
export function monthOf(isoDate: string): MonthNumber {
  const month = Number(isoDate.slice(5, 7));
  return (month >= 1 && month <= 12 ? month : 1) as MonthNumber;
}

function shift(month: MonthNumber, by: number): MonthNumber {
  return ((((month - 1 + by) % 12) + 12) % 12 + 1) as MonthNumber;
}

/* ---------- campus season ---------- */

export function campusSeason(month: MonthNumber): CampusSeason {
  if (month === 10 || month === 11) return 'firstRains';
  if (month === 12 || month <= 2) return 'rainySeason';
  if (month <= 5) return 'wildflowerSeason';
  return 'drySeason';
}

export function campusSeasonLabel(season: CampusSeason): string {
  switch (season) {
    case 'firstRains':
      return 'First rains';
    case 'rainySeason':
      return 'Rainy season';
    case 'wildflowerSeason':
      return 'Wildflower season';
    case 'drySeason':
      return 'Dry season';
  }
}

/** Last month of each campus season. */
export function campusSeasonEnd(season: CampusSeason): MonthNumber {
  switch (season) {
    case 'firstRains':
      return 11;
    case 'rainySeason':
      return 2;
    case 'wildflowerSeason':
      return 5;
    case 'drySeason':
      return 9;
  }
}

/** "Rainy season until the end of February". Season data is by month, so the end is a month, not a day. */
export function formatSeasonLine(month: MonthNumber): string {
  const season = campusSeason(month);
  return `${campusSeasonLabel(season)} until the end of ${monthLong(campusSeasonEnd(season))}`;
}

/** "Rainy season · until February", for a short eyebrow. */
export function formatSeasonEyebrow(month: MonthNumber): string {
  const season = campusSeason(month);
  return `${campusSeasonLabel(season)} · until ${monthLong(campusSeasonEnd(season))}`;
}

/* ---------- phases ---------- */

export function phaseLabel(phase: SeasonalPhase): string {
  switch (phase) {
    case 'blooming':
      return 'Blooming';
    case 'fruiting':
      return 'In fruit';
    case 'leafColor':
      return 'Fall color';
    case 'leafless':
      return 'Bare';
    case 'cones':
      return 'Cones';
    case 'present':
      return 'Around';
    case 'nesting':
      return 'Nesting';
    case 'withYoung':
      return 'With young';
    case 'courting':
      return 'Courting';
    case 'calling':
      return 'Calling';
    case 'flocking':
      return 'Flocking';
    case 'caching':
      return 'Caching';
    case 'passingThrough':
      return 'Passing through';
  }
}

/** How much a phase is worth going out for. Bare branches and year-round residents barely count. */
const PHASE_WEIGHT: Record<SeasonalPhase, number> = {
  blooming: 1.5,
  fruiting: 1.1,
  leafColor: 1.2,
  leafless: 0,
  cones: 0.4,
  present: 0.8,
  nesting: 1.2,
  withYoung: 1.3,
  courting: 1.2,
  calling: 1.5,
  flocking: 0.9,
  caching: 0.9,
  passingThrough: 1.5,
};

/** A phase that counts as "in season" for the codex and the out-now row. */
export function isNotablePhase(phase: SeasonalPhase): boolean {
  return PHASE_WEIGHT[phase] >= 1;
}

const STATUS_RANK: Record<SeasonalStatus, number> = { starting: 3, ending: 2.5, peak: 2, offSeason: 0 };

/** Weather is rarer news than the hour, so it outranks it; both lift a resident into the row. */
const BOOST_RANK: Record<SeasonalBoost, number> = { afterRain: 4, fog: 4, sunshine: 3.5, atDawn: 2.5, atDusk: 2.5, atNight: 2.5 };

/* ---------- windows ---------- */

export function isAllYear(window: SeasonalWindow): boolean {
  return window.months.length === 12;
}

export function windowStatus(window: SeasonalWindow, month: MonthNumber): SeasonalStatus {
  if (!window.months.includes(month)) return 'offSeason';
  if (isAllYear(window) || window.months.length === 1) return 'peak';
  if (!window.months.includes(shift(month, -1))) return 'starting';
  if (!window.months.includes(shift(month, 1))) return 'ending';
  return 'peak';
}

/** First and last month, following the window across the new year. */
export function windowBounds(window: SeasonalWindow): { first: MonthNumber; last: MonthNumber } {
  const first = window.months.find((m) => !window.months.includes(shift(m, -1))) ?? window.months[0] ?? 1;
  const last = window.months.find((m) => !window.months.includes(shift(m, 1))) ?? window.months[window.months.length - 1] ?? 12;
  return { first, last };
}

/** "Dec – Mar", or "All year". */
export function formatWindowRange(window: SeasonalWindow): string {
  if (isAllYear(window)) return 'All year';
  const { first, last } = windowBounds(window);
  return first === last ? monthShort(first) : `${monthShort(first)} – ${monthShort(last)}`;
}

/** The window that best describes this month: newest news first, then the most notable phase. */
export function currentWindow(seasonality: Seasonality, month: MonthNumber): SeasonalWindow | null {
  const candidates = seasonality.windows.filter((w) => w.months.includes(month));
  const score = (w: SeasonalWindow) => (isAllYear(w) ? 0 : STATUS_RANK[windowStatus(w, month)]) + PHASE_WEIGHT[w.phase];
  return [...candidates].sort((a, b) => score(b) - score(a))[0] ?? null;
}

/** The next notable window to begin after this month, and how many months away it is. */
export function nextWindow(seasonality: Seasonality, month: MonthNumber): { window: SeasonalWindow; monthsAway: number } | null {
  let best: { window: SeasonalWindow; monthsAway: number } | null = null;
  for (const window of seasonality.windows) {
    if (isAllYear(window) || !isNotablePhase(window.phase)) continue;
    const { first } = windowBounds(window);
    const monthsAway = ((first - month + 12) % 12) || 12;
    if (!best || monthsAway < best.monthsAway) best = { window, monthsAway };
  }
  return best;
}

/* ---------- conditions ---------- */

/** Reads after "54° and …". Swift: a `SkyCondition` extension. */
export function skyPhrase(sky: SkyCondition): string {
  switch (sky) {
    case 'clear':
      return 'clear';
    case 'cloudy':
      return 'cloudy';
    case 'fog':
      return 'foggy';
    case 'drizzle':
      return 'drizzling';
    case 'rain':
      return 'raining';
  }
}

function isWet(conditions: CampusConditions): boolean {
  return conditions.sky === 'rain' || conditions.sky === 'drizzle';
}

/** Raining now, or rained in the past day. */
export function rainedRecently(conditions: CampusConditions): boolean {
  return isWet(conditions) || (conditions.hoursSinceRain !== null && conditions.hoursSinceRain <= 24);
}

/** "54° and drizzling". Swift: `Measurement<UnitTemperature>.formatted()` handles °F / °C by locale. */
export function formatConditions(conditions: CampusConditions): string {
  return `${conditions.temperatureF}° and ${skyPhrase(conditions.sky)}`;
}

/** "54°". */
export function formatTemperature(conditions: CampusConditions): string {
  return `${conditions.temperatureF}°`;
}

/** "Drizzling", for a label on its own. */
export function skyLabel(sky: SkyCondition): string {
  const phrase = skyPhrase(sky);
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

/** Why today in particular is good for this, or null. */
export function boostFor(seasonality: Seasonality, conditions: CampusConditions): SeasonalBoost | null {
  if (seasonality.cues.includes('afterRain') && rainedRecently(conditions)) return 'afterRain';
  if (seasonality.cues.includes('fog') && conditions.sky === 'fog') return 'fog';
  if (seasonality.cues.includes('sunshine') && conditions.sky === 'clear' && conditions.dayPhase === 'day') return 'sunshine';
  const { activity } = seasonality;
  if (conditions.dayPhase === 'dawn' && activity === 'crepuscular') return 'atDawn';
  if (conditions.dayPhase === 'dusk' && (activity === 'crepuscular' || activity === 'nocturnal')) return 'atDusk';
  if (conditions.dayPhase === 'night' && activity === 'nocturnal') return 'atNight';
  return null;
}

/** Sun-lovers hide on grey days: poppies close, lizards stay under cover. */
function isSuppressed(seasonality: Seasonality, conditions: CampusConditions): boolean {
  return seasonality.cues.includes('sunshine') && (isWet(conditions) || conditions.dayPhase === 'night');
}

export function boostLabel(boost: SeasonalBoost): string {
  switch (boost) {
    case 'afterRain':
      return 'After rain';
    case 'sunshine':
      return 'Sun’s out';
    case 'fog':
      return 'In the fog';
    case 'atDawn':
      return 'Out at dawn';
    case 'atDusk':
      return 'Out at dusk';
    case 'atNight':
      return 'Out tonight';
  }
}

/** Short status under a name: "Just blooming", "Last weeks", or the boost. */
export function outNowCaption(item: Pick<OutNowItem, 'window' | 'status' | 'boost'>): string {
  if (item.boost) return boostLabel(item.boost);
  const { phase } = item.window;
  if (item.status === 'starting') return phase === 'present' || phase === 'passingThrough' ? 'Just arrived' : `Just ${phaseLabel(phase).toLowerCase()}`;
  if (item.status === 'ending') return phase === 'present' ? 'Leaving soon' : 'Last weeks';
  return phaseLabel(phase);
}

/* ---------- ranking ---------- */

export interface OutNowCandidate {
  seasonality: Seasonality;
  name: string;
  isCollected: boolean;
  isRare: boolean;
}

/** Everything worth looking for right now, best first. */
export function rankOutNow(candidates: OutNowCandidate[], conditions: CampusConditions): OutNowItem[] {
  const month = monthOf(conditions.date);
  const items: OutNowItem[] = [];
  for (const { seasonality, name, isCollected, isRare } of candidates) {
    const window = currentWindow(seasonality, month);
    if (!window) continue;
    const status = windowStatus(window, month);
    const boost = boostFor(seasonality, conditions);
    // A year-round resident is only news when the weather or the hour brings it out.
    if (isAllYear(window) && !boost) continue;
    if (!isNotablePhase(window.phase) && !boost) continue;
    if (isSuppressed(seasonality, conditions)) continue;
    const score =
      (isAllYear(window) ? 0 : STATUS_RANK[status]) +
      PHASE_WEIGHT[window.phase] +
      (boost ? BOOST_RANK[boost] : 0) +
      (isCollected ? 0 : 0.5) +
      (isRare ? 0.3 : 0);
    items.push({ id: `now-${seasonality.id}`, kingdom: seasonality.kingdom, targetId: seasonality.id, name, window, status, boost, isCollected, score });
  }
  return items.sort((a, b) => b.score - a.score);
}

/* ---------- names in running text ---------- */

/** Words in common names that stay capitalized mid-sentence because they are places, or Oski's own name. */
const PROPER_NAME_WORDS = new Set([
  'Pacific', 'California', 'American', 'European', 'Virginia', 'Oski', 'Anna’s', "Anna's", 'Oregon', 'Canary', 'Island',
  'Mexican', 'Chilean', 'English', 'Tasmanian', 'Douglas', 'Cleveland', 'Matilija',
]);

/** "Pacific Chorus Frog" → "Pacific chorus frog", for running text. */
export function nameInSentence(name: string): string {
  return name
    .split(' ')
    .map((word) => (PROPER_NAME_WORDS.has(word) ? word : word.toLowerCase()))
    .join(' ');
}

/* ---------- calendar ---------- */

/** Swift: `struct SeasonStripCell: Identifiable`. */
export interface SeasonStripCell {
  id: string;
  initial: string;
  /** The most notable phase that month, or null when nothing is happening. */
  phase: SeasonalPhase | null;
  isCurrent: boolean;
}

export function seasonStrip(seasonality: Seasonality, current: MonthNumber): SeasonStripCell[] {
  return MONTHS.map((month) => {
    const window = [...seasonality.windows]
      .filter((w) => w.months.includes(month) && w.phase !== 'leafless')
      .sort((a, b) => PHASE_WEIGHT[b.phase] - PHASE_WEIGHT[a.phase])[0];
    return { id: `${seasonality.id}-m${month}`, initial: monthInitial(month), phase: window?.phase ?? null, isCurrent: month === current };
  });
}

/** "Blooming now · Dec – Mar", "Back in March · Blooming", "Here all year". */
export function seasonStatusLine(seasonality: Seasonality, month: MonthNumber): string {
  const window = currentWindow(seasonality, month);
  if (window && isNotablePhase(window.phase) && !isAllYear(window)) {
    const status = windowStatus(window, month);
    const qualifier = status === 'starting' ? 'just started' : status === 'ending' ? `until ${monthLong(windowBounds(window).last)}` : 'now';
    return `${phaseLabel(window.phase)} ${qualifier} · ${formatWindowRange(window)}`;
  }
  const next = nextWindow(seasonality, month);
  if (next) return `${phaseLabel(next.window.phase)} from ${monthLong(windowBounds(next.window).first)}`;
  return window && isAllYear(window) ? 'Here all year' : 'Nothing seasonal';
}
