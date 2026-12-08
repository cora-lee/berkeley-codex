import { useState } from 'react';
import type { MonthNumber } from '../models/Seasonality';
import { MONTHS, monthLong, monthShort } from '../logic/seasonality';
import { busiestMonth, countsByMonth, formatPhotoCount, openingMonth } from '../logic/photoCalendar';
import type { GridPhotoContent } from './usePlantDetailViewModel';

/** A grid photo with the month it was taken in, any year. Swift: `struct CalendarPhoto: Identifiable`. */
export interface CalendarPhotoContent extends GridPhotoContent {
  month: MonthNumber;
}

/** One month in the year grid. Swift: `struct PhotoMonthModel: Identifiable`. */
export interface PhotoMonthContent {
  id: MonthNumber;
  /** "Apr" */
  label: string;
  count: number;
  /** First photo from that month that isn't covered; null when the month has none. */
  coverUrl: string | null;
  isSelected: boolean;
  /** The month the app is showing as now. */
  isCurrent: boolean;
}

/**
 * The calendar tab on a plant or animal profile: twelve months with a cover photo each, and the chosen
 * month's photos underneath. Swift: `@Observable final class PhotoCalendarViewModel`.
 *
 * @param photos Newest first; the chosen month's grid keeps that order.
 * @param currentMonth The presented month, ringed in the grid and opened first when it has photos.
 */
export function usePhotoCalendarViewModel(photos: CalendarPhotoContent[], currentMonth: MonthNumber) {
  const counts = countsByMonth(photos);
  const [selected, setSelected] = useState<MonthNumber>(() => openingMonth(counts, currentMonth));

  const months: PhotoMonthContent[] = MONTHS.map((month) => ({
    id: month,
    label: monthShort(month),
    count: counts[month],
    coverUrl: photos.find((p) => p.month === month && !p.isObscured)?.photoUrl ?? null,
    isSelected: month === selected,
    isCurrent: month === currentMonth,
  }));

  const busiest = busiestMonth(counts);
  const monthPhotos = photos.filter((p) => p.month === selected);

  return {
    state: {
      hasPhotos: photos.length > 0,
      months,
      /** "April" */
      monthTitle: monthLong(selected),
      /** "18 photos" */
      countLine: formatPhotoCount(counts[selected]),
      caption:
        busiest === null
          ? 'No dated photos yet.'
          : `Photos from every year, by the month they were taken. Seen most in ${monthLong(busiest)}.`,
      photos: monthPhotos,
      emptyLine: `Nobody has photographed it in ${monthLong(selected)} yet.`,
    },
    actions: {
      selectMonth: (month: MonthNumber) => setSelected(month),
    },
  };
}
