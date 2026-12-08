import { useState } from 'react';
import { useAppStore } from './AppStore';
import { makeEventDetailRoute } from './useRootViewModel';
import type { CampusEvent, EventCategory } from '../models/CampusEvent';
import {
  addDays,
  addMonths,
  categoriesByDay,
  dateBadge,
  dateForMonth,
  eventsAfter,
  eventsOn,
  formatDayTitle,
  formatDuration,
  formatGoingShort,
  formatMonthTitle,
  formatTime,
  isSameMonth,
  monthCells,
  monthKey,
  monthOfDate,
  WEEKDAY_INITIALS,
  type CalendarCell,
} from '../logic/calendar';
import { eventCategories, eventCategoryFilterLabels, eventCategoryLabels } from '../logic/eventData';
import { localIsoDate } from '../logic/demoTimeline';
import { promoPhotos, recapPhotos } from '../logic/eventPhotos';
import { alertBanner, eventAlertNote } from '../logic/weatherAlert';

/** Swift: `enum EventFilter: Hashable { case all, category(EventCategory) }` */
export type EventFilter = 'all' | EventCategory;

export interface EventFilterOption {
  id: EventFilter;
  label: string;
  isSelected: boolean;
}

/** One event in a list, formatted. Swift: `struct EventRowModel: Identifiable`. */
export interface EventRowState {
  id: string;
  title: string;
  category: EventCategory;
  categoryLabel: string;
  /** Two short lines in the leading column: "10 AM" / "2 hr" on a day, or "DEC" / "12" in "Coming up". */
  leadingTop: string;
  leadingBottom: string;
  /** "Grinnell Natural Area, by the footbridge" */
  place: string;
  /** "Strawberry Creek Crew" */
  hostName: string;
  goingLine: string;
  isGoing: boolean;
  /** The event's first photo (a promo photo, or a recap once it's over), or null. */
  photoUrl: string | null;
  /** A weather alert covers it, e.g. "Flash Flood Warning. Check with the host before you go.", or null. */
  alertNote: string | null;
}

export interface MonthCalendarState {
  /** Changes when the month changes, so the grid can animate. */
  id: string;
  title: string;
  weekdayInitials: string[];
  cells: CalendarCell[];
  /** -1 paging back, 1 paging forward, 0 for the first show. Picks which way the grid slides. */
  step: -1 | 0 | 1;
  canGoBack: boolean;
}

export const UPCOMING_LIMIT = 4;

export function eventRow(event: CampusEvent, leading: 'time' | 'date', alertNote: string | null = null): EventRowState {
  const badge = dateBadge(event.date);
  return {
    id: event.id,
    title: event.title,
    category: event.category,
    categoryLabel: eventCategoryLabels[event.category],
    leadingTop: leading === 'time' ? formatTime(event.startMinute) : badge.month,
    leadingBottom: leading === 'time' ? formatDuration(event.durationMinutes) : badge.day,
    place: event.place,
    hostName: event.hostName,
    goingLine: formatGoingShort(event.goingCount, event.isGoing),
    isGoing: event.isGoing,
    photoUrl: (promoPhotos(event)[0] ?? recapPhotos(event)[0])?.url ?? null,
    alertNote,
  };
}

/** The Events tab: a month calendar of nature and restoration events, the chosen day's events, and what's coming up. */
export function useEventsViewModel() {
  const { state, dispatch } = useAppStore();
  const [filter, setFilter] = useState<EventFilter>('all');
  const [step, setStep] = useState<-1 | 0 | 1>(0);

  const today = localIsoDate(new Date());
  const selected = state.calendarSelectedDate;
  const month = monthOfDate(selected);
  const visible = filter === 'all' ? state.events : state.events.filter((event) => event.category === filter);

  const calendar: MonthCalendarState = {
    id: monthKey(month),
    title: formatMonthTitle(month),
    weekdayInitials: WEEKDAY_INITIALS,
    cells: monthCells(month, selected, today, categoriesByDay(visible, month), null),
    step,
    canGoBack: true,
  };

  // Events are outdoors, so one that meets while an alert is on says so.
  const row = (event: CampusEvent, leading: 'time' | 'date') => eventRow(event, leading, eventAlertNote(event, state.campusAlert, today));
  const dayEvents = eventsOn(visible, selected).map((event) => row(event, 'time'));
  // "Coming up" starts after the chosen day; from a past day it starts today, so nothing already over is listed.
  const upcomingAfter = selected < today ? addDays(today, -1) : selected;
  const upcoming = eventsAfter(visible, upcomingAfter, UPCOMING_LIMIT).map((event) => row(event, 'date'));

  const showMonth = (delta: -1 | 1) => {
    setStep(delta);
    dispatch({ type: 'selectCalendarDate', date: dateForMonth(addMonths(month, delta), today) });
  };

  return {
    state: {
      title: 'Events',
      alert: alertBanner(state.campusAlert),
      filters: [
        { id: 'all' as const, label: 'All', isSelected: filter === 'all' },
        ...eventCategories.map((category) => ({ id: category, label: eventCategoryFilterLabels[category], isSelected: filter === category })),
      ] satisfies EventFilterOption[],
      calendar,
      /** "Jump to today" shows when the calendar has moved off today. */
      showsTodayButton: selected !== today,
      isShowingTodayMonth: isSameMonth(month, monthOfDate(today)),
      dayTitle: formatDayTitle(selected, today),
      dayEvents,
      emptyDayLine: selected < today ? 'Nothing was on this day.' : 'Nothing planned yet. Start something?',
      canAddOnDay: selected >= today,
      upcoming,
    },
    actions: {
      selectFilter: setFilter,
      selectDate: (date: string) => dispatch({ type: 'selectCalendarDate', date }),
      showPreviousMonth: () => showMonth(-1),
      showNextMonth: () => showMonth(1),
      showToday: () => {
        setStep(selected < today ? 1 : -1);
        dispatch({ type: 'selectCalendarDate', date: today });
      },
      openEvent: (eventId: string) => dispatch({ type: 'push', route: makeEventDetailRoute(eventId) }),
      /** The form opens on the chosen day, or today when a past day is chosen. */
      addEvent: () => dispatch({ type: 'presentEventComposer', date: selected < today ? today : selected }),
    },
  };
}
