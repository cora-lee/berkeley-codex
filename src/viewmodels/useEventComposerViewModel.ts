import { useState } from 'react';
import { useAppStore } from './AppStore';
import type { CalendarMonth, CampusEventDraft, EventCategory, EventHostKind } from '../models/CampusEvent';
import {
  addMonths,
  categoriesByDay,
  clamp,
  DURATION_STEP,
  draftHint,
  draftProblems,
  EARLIEST_START,
  EVENT_TIME_STEP,
  eventFromDraft,
  formatDuration,
  formatMonthTitle,
  formatShortDay,
  formatTime,
  isSameMonth,
  LATEST_START,
  MAX_DURATION,
  MIN_DURATION,
  monthCells,
  monthKey,
  monthOfDate,
  TITLE_MAX_LENGTH,
  WEEKDAY_INITIALS,
} from '../logic/calendar';
import { eventCategories, eventCategoryLabels, eventHostKindLabels, eventHostKinds } from '../logic/eventData';
import { localIsoDate } from '../logic/demoTimeline';
import { MAX_PROMO_PHOTOS } from '../logic/eventPhotos';
import type { MonthCalendarState } from './useEventsViewModel';

export interface ChoiceOption<T extends string> {
  id: T;
  label: string;
  isSelected: boolean;
}

const DEFAULT_START = 10 * 60;
const DEFAULT_DURATION = 120;

let eventCounter = 0;

function newDraft(date: string): CampusEventDraft {
  return {
    title: '',
    category: 'restoration',
    hostKind: 'student',
    hostName: '',
    date,
    startMinute: DEFAULT_START,
    durationMinutes: DEFAULT_DURATION,
    place: '',
    details: '',
    photoUrls: [],
  };
}

/**
 * The new-event form, shown over the app from the Events tab.
 * Swift: `@Observable final class EventComposerViewModel` owned by the sheet, so a fresh one starts each time it opens.
 */
export function useEventComposerViewModel() {
  const { state, dispatch } = useAppStore();
  const today = localIsoDate(new Date());
  const openedOn = state.eventComposerDate ?? today;
  const [draft, setDraft] = useState<CampusEventDraft>(() => newDraft(openedOn));
  const [month, setMonth] = useState<CalendarMonth>(() => monthOfDate(openedOn));
  const [step, setStep] = useState<-1 | 0 | 1>(0);

  const update = (patch: Partial<CampusEventDraft>) => setDraft((current) => ({ ...current, ...patch }));
  const problems = draftProblems(draft, today);
  const canGoBack = !isSameMonth(month, monthOfDate(today));

  const calendar: MonthCalendarState = {
    id: monthKey(month),
    title: formatMonthTitle(month),
    weekdayInitials: WEEKDAY_INITIALS,
    // Dots show what's already on each day, so a host can avoid clashing with another event.
    cells: monthCells(month, draft.date, today, categoriesByDay(state.events, month), today),
    step,
    canGoBack,
  };

  const showMonth = (delta: -1 | 1) => {
    if (delta === -1 && !canGoBack) return;
    setStep(delta);
    setMonth(addMonths(month, delta));
  };

  return {
    state: {
      title: 'New event',
      draft,
      titleMaxLength: TITLE_MAX_LENGTH,
      categories: eventCategories.map((id) => ({ id, label: eventCategoryLabels[id], isSelected: draft.category === id })) satisfies ChoiceOption<EventCategory>[],
      hostKinds: eventHostKinds.map((id) => ({ id, label: eventHostKindLabels[id], isSelected: draft.hostKind === id })) satisfies ChoiceOption<EventHostKind>[],
      /** The host name field only shows for a club or campus group; a student posts as themselves. */
      showsHostName: draft.hostKind !== 'student',
      hostNamePlaceholder: draft.hostKind === 'club' ? 'Club name' : 'Group or department',
      postingAsLine: `Posted as @${state.user.handle}`,
      calendar,
      dateLine: formatShortDay(draft.date),
      startLine: formatTime(draft.startMinute),
      canEarlier: draft.startMinute > EARLIEST_START,
      canLater: draft.startMinute < LATEST_START,
      durationLine: formatDuration(draft.durationMinutes),
      canShorter: draft.durationMinutes > MIN_DURATION,
      canLonger: draft.durationMinutes < MAX_DURATION,
      /** Photos to promote the event; more can be added from the event page until it starts. */
      canAddPhoto: draft.photoUrls.length < MAX_PROMO_PHOTOS,
      canPost: problems.length === 0,
      hint: draftHint(problems),
    },
    actions: {
      setTitle: (title: string) => update({ title }),
      setCategory: (category: EventCategory) => update({ category }),
      setHostKind: (hostKind: EventHostKind) => update({ hostKind }),
      setHostName: (hostName: string) => update({ hostName }),
      selectDate: (date: string) => {
        if (date >= today) update({ date });
      },
      showPreviousMonth: () => showMonth(-1),
      showNextMonth: () => showMonth(1),
      startEarlier: () => update({ startMinute: clamp(draft.startMinute - EVENT_TIME_STEP, EARLIEST_START, LATEST_START) }),
      startLater: () => update({ startMinute: clamp(draft.startMinute + EVENT_TIME_STEP, EARLIEST_START, LATEST_START) }),
      shorter: () => update({ durationMinutes: clamp(draft.durationMinutes - DURATION_STEP, MIN_DURATION, MAX_DURATION) }),
      longer: () => update({ durationMinutes: clamp(draft.durationMinutes + DURATION_STEP, MIN_DURATION, MAX_DURATION) }),
      setPlace: (place: string) => update({ place }),
      setDetails: (details: string) => update({ details }),
      /** NATIVE: `PhotosPicker` — see NATIVE_TODO.md. */
      addPhotos: (urls: string[]) => setDraft((current) => ({ ...current, photoUrls: [...current.photoUrls, ...urls].slice(0, MAX_PROMO_PHOTOS) })),
      removePhoto: (index: number) => setDraft((current) => ({ ...current, photoUrls: current.photoUrls.filter((_, i) => i !== index) })),
      post: () => {
        if (problems.length > 0) return;
        eventCounter += 1;
        // NATIVE: success haptic on post — see NATIVE_TODO.md
        dispatch({ type: 'addEvent', event: eventFromDraft(draft, `event-new-${eventCounter}`, state.user.handle) });
      },
      cancel: () => dispatch({ type: 'dismissEventComposer' }),
    },
  };
}
