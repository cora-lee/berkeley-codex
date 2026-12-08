// Pure month math for the calendar tab on a plant or animal profile. Every year's photos are folded into the
// month they were taken, so the twelve months read as "when people see it", not as a diary of one year.
// Swift: a `PhotoCalendar` struct with static functions.

import type { MonthNumber } from '../models/Seasonality';
import { MONTHS } from './seasonality';

/** Anything with a month can go on the calendar. */
export interface MonthDated {
  month: MonthNumber;
}

/** How many photos fall in each month. Swift: `[MonthNumber: Int]`. */
export type MonthCounts = Record<MonthNumber, number>;

export function countsByMonth(items: MonthDated[]): MonthCounts {
  const counts = Object.fromEntries(MONTHS.map((m) => [m, 0])) as MonthCounts;
  for (const item of items) counts[item.month] += 1;
  return counts;
}

/** The month with the most photos; the earliest one wins a tie. Null when there are none. */
export function busiestMonth(counts: MonthCounts): MonthNumber | null {
  let best: MonthNumber | null = null;
  for (const month of MONTHS) {
    if (counts[month] > 0 && (best === null || counts[month] > counts[best])) best = month;
  }
  return best;
}

/** Where the calendar opens: this month if anyone has photographed it now, otherwise its busiest month. */
export function openingMonth(counts: MonthCounts, current: MonthNumber): MonthNumber {
  return counts[current] > 0 ? current : (busiestMonth(counts) ?? current);
}

/** "1 photo", "18 photos" */
export function formatPhotoCount(count: number): string {
  return `${count} ${count === 1 ? 'photo' : 'photos'}`;
}
