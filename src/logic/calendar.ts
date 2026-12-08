// Pure date math for the events calendar. Dates are local `YYYY-MM-DD` strings so nothing shifts across time zones.
// Swift: `Calendar.current` (`dateComponents`, `date(byAdding:)`, `range(of: .day, in: .month)`) and `Date.FormatStyle`.

import type { CalendarDay, CalendarMonth, CampusEvent, CampusEventDraft, EventCategory } from '../models/CampusEvent';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Single-letter weekday headers, Sunday first (US locale). Swift: `Calendar.current.veryShortWeekdaySymbols`. */
export const WEEKDAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function isoDate(year: number, month: number, day: number): string {
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** Splits `YYYY-MM-DD` into numbers. */
function parts(iso: string): { year: number; month: number; day: number } {
  const [year = 1970, month = 1, day = 1] = iso.split('-').map(Number);
  return { year, month, day };
}

/** Noon avoids daylight-saving edges when stepping by days. */
function toDate(iso: string): Date {
  const { year, month, day } = parts(iso);
  return new Date(year, month - 1, day, 12);
}

function monthName(index: number): string {
  return MONTH_NAMES[index] ?? '';
}

function weekdayName(index: number): string {
  return WEEKDAY_NAMES[index] ?? '';
}

function fromDate(date: Date): string {
  return isoDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function addDays(iso: string, days: number): string {
  const date = toDate(iso);
  date.setDate(date.getDate() + days);
  return fromDate(date);
}

export function monthOfDate(iso: string): CalendarMonth {
  const { year, month } = parts(iso);
  return { year, month };
}

export function addMonths({ year, month }: CalendarMonth, delta: number): CalendarMonth {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function isSameMonth(a: CalendarMonth, b: CalendarMonth): boolean {
  return a.year === b.year && a.month === b.month;
}

/** Stable key for a month, e.g. "2026-12". */
export function monthKey({ year, month }: CalendarMonth): string {
  return `${year}-${pad(month)}`;
}

function daysInMonth({ year, month }: CalendarMonth): number {
  return new Date(year, month, 0).getDate();
}

/** First day of the month, `YYYY-MM-01`. */
export function firstOfMonth({ year, month }: CalendarMonth): string {
  return isoDate(year, month, 1);
}

/** Every cell of a Sunday-first month grid, padded to whole weeks. */
export function monthGrid(month: CalendarMonth): CalendarDay[] {
  const leading = new Date(month.year, month.month - 1, 1).getDay();
  const count = daysInMonth(month);
  const trailing = (7 - ((leading + count) % 7)) % 7;
  const key = monthKey(month);
  return [
    ...Array.from({ length: leading }, (_, i) => ({ id: `${key}-lead-${i}`, date: null, dayNumber: null })),
    ...Array.from({ length: count }, (_, i) => ({ id: isoDate(month.year, month.month, i + 1), date: isoDate(month.year, month.month, i + 1), dayNumber: i + 1 })),
    ...Array.from({ length: trailing }, (_, i) => ({ id: `${key}-trail-${i}`, date: null, dayNumber: null })),
  ];
}

/** "December 2026" */
export function formatMonthTitle({ year, month }: CalendarMonth): string {
  return `${monthName(month - 1)} ${year}`;
}

/** "Today", "Tomorrow", or "Saturday, December 12". */
export function formatDayTitle(iso: string, today: string): string {
  if (iso === today) return 'Today';
  if (iso === addDays(today, 1)) return 'Tomorrow';
  const date = toDate(iso);
  return `${weekdayName(date.getDay())}, ${monthName(date.getMonth())} ${date.getDate()}`;
}

/** "Sat, Dec 12" */
export function formatShortDay(iso: string): string {
  const date = toDate(iso);
  return `${weekdayName(date.getDay()).slice(0, 3)}, ${monthName(date.getMonth()).slice(0, 3)} ${date.getDate()}`;
}

/** "DEC" and "12", for the date badge on an upcoming event. */
export function dateBadge(iso: string): { month: string; day: string; weekday: string } {
  const date = toDate(iso);
  return {
    month: monthName(date.getMonth()).slice(0, 3),
    day: String(date.getDate()),
    weekday: weekdayName(date.getDay()).slice(0, 3),
  };
}

/** "10 AM", "9:30 AM", "Noon". */
export function formatTime(minuteOfDay: number): string {
  const minutes = ((minuteOfDay % 1440) + 1440) % 1440;
  if (minutes === 720) return 'Noon';
  const hour24 = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const suffix = hour24 < 12 ? 'AM' : 'PM';
  return minute === 0 ? `${hour12} ${suffix}` : `${hour12}:${pad(minute)} ${suffix}`;
}

/** "10 AM to Noon" */
export function formatTimeRange(startMinute: number, durationMinutes: number): string {
  return `${formatTime(startMinute)} to ${formatTime(startMinute + durationMinutes)}`;
}

/** "2 hr", "90 min", "2.5 hr" */
export function formatDuration(durationMinutes: number): string {
  if (durationMinutes < 60) return `${durationMinutes} min`;
  const hours = durationMinutes / 60;
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} hr`;
}

export function compareEvents(a: CampusEvent, b: CampusEvent): number {
  return a.date === b.date ? a.startMinute - b.startMinute : a.date < b.date ? -1 : 1;
}

export function eventsOn(events: CampusEvent[], iso: string): CampusEvent[] {
  return events.filter((event) => event.date === iso).sort(compareEvents);
}

/** Events strictly after `iso`, soonest first. */
export function eventsAfter(events: CampusEvent[], iso: string, limit: number): CampusEvent[] {
  return events
    .filter((event) => event.date > iso)
    .sort(compareEvents)
    .slice(0, limit);
}

/** Categories on each day of a month, in first-seen order, for the dots under each date. */
export function categoriesByDay(events: CampusEvent[], month: CalendarMonth): Record<string, EventCategory[]> {
  const prefix = `${monthKey(month)}-`;
  const byDay: Record<string, EventCategory[]> = {};
  for (const event of [...events].sort(compareEvents)) {
    if (!event.date.startsWith(prefix)) continue;
    const list = byDay[event.date] ?? [];
    if (!list.includes(event.category)) list.push(event.category);
    byDay[event.date] = list;
  }
  return byDay;
}

/** "12 going", "You and 11 others are going", "You're going". */
export function formatGoing(goingCount: number, isGoing: boolean): string {
  if (!isGoing) return goingCount === 0 ? 'Be the first to go' : `${goingCount} going`;
  const others = goingCount - 1;
  if (others <= 0) return "You're going";
  return `You and ${others} ${others === 1 ? 'other' : 'others'} are going`;
}

/** Short form for list rows: "12 going", "You're going". */
export function formatGoingShort(goingCount: number, isGoing: boolean): string {
  return isGoing ? "You're going" : `${goingCount} going`;
}

// MARK: - New event form

export const EVENT_TIME_STEP = 30;
export const EARLIEST_START = 6 * 60;
export const LATEST_START = 21 * 60;
export const DURATION_STEP = 30;
export const MIN_DURATION = 30;
export const MAX_DURATION = 8 * 60;
export const TITLE_MAX_LENGTH = 60;

export type DraftProblem = 'title' | 'hostName' | 'place' | 'pastDate';

/** What still stops the draft from being posted, in form order. Empty when it can be posted. */
export function draftProblems(draft: CampusEventDraft, today: string): DraftProblem[] {
  const problems: DraftProblem[] = [];
  if (draft.title.trim().length === 0) problems.push('title');
  if (draft.hostKind !== 'student' && draft.hostName.trim().length === 0) problems.push('hostName');
  if (draft.date < today) problems.push('pastDate');
  if (draft.place.trim().length === 0) problems.push('place');
  return problems;
}

const problemPhrases: Record<DraftProblem, string> = {
  title: 'a name',
  hostName: 'who is hosting',
  place: 'where to meet',
  pastDate: 'a date from today on',
};

/** "Add a name and where to meet to post." or null when nothing is missing. */
export function draftHint(problems: DraftProblem[]): string | null {
  if (problems.length === 0) return null;
  const phrases = problems.map((p) => problemPhrases[p]);
  const list = phrases.length === 1 ? phrases[0] : `${phrases.slice(0, -1).join(', ')} and ${phrases[phrases.length - 1]}`;
  return `Add ${list} to post.`;
}

/** Turns a valid draft into a posted event by the signed-in student. */
export function eventFromDraft(draft: CampusEventDraft, id: string, studentHandle: string): CampusEvent {
  return {
    id,
    title: draft.title.trim(),
    category: draft.category,
    hostKind: draft.hostKind,
    hostName: draft.hostKind === 'student' ? `@${studentHandle}` : draft.hostName.trim(),
    date: draft.date,
    startMinute: draft.startMinute,
    durationMinutes: draft.durationMinutes,
    place: draft.place.trim(),
    details: draft.details.trim(),
    bring: null,
    // Whoever posts an event is going to it.
    goingCount: 1,
    isGoing: true,
    isMine: true,
    photos: draft.photoUrls.map((url, index) => ({ id: `${id}-photo-${index + 1}`, url, kind: 'promo', addedBy: studentHandle, credit: null })),
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// MARK: - Month grid view state

/** Most category dots shown under one date. */
export const MAX_DAY_DOTS = 3;

/** One cell of a month grid, ready to draw. Swift: `struct CalendarCell: Identifiable`. */
export interface CalendarCell {
  id: string;
  /** `YYYY-MM-DD`, or null for a padding cell. */
  date: string | null;
  dayNumber: number | null;
  isSelected: boolean;
  isToday: boolean;
  /** Before `earliest` (the date picker on the new-event form can't pick a past day). */
  isDisabled: boolean;
  categories: EventCategory[];
}

export function monthCells(
  month: CalendarMonth,
  selectedDate: string,
  today: string,
  byDay: Record<string, EventCategory[]>,
  earliest: string | null,
): CalendarCell[] {
  return monthGrid(month).map(({ id, date, dayNumber }) => ({
    id,
    date,
    dayNumber,
    isSelected: date === selectedDate,
    isToday: date === today,
    isDisabled: date !== null && earliest !== null && date < earliest,
    categories: date ? (byDay[date] ?? []).slice(0, MAX_DAY_DOTS) : [],
  }));
}

/** Where the selection lands after paging to `month`: today if it's in that month, else the 1st. */
export function dateForMonth(month: CalendarMonth, today: string): string {
  return isSameMonth(month, monthOfDate(today)) ? today : firstOfMonth(month);
}
