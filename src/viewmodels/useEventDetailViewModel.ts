import { useRef } from 'react';
import { useAppStore } from './AppStore';
import type { CampusEvent, EventCategory, EventPhoto } from '../models/CampusEvent';
import type { DetailRowData } from '../models/DetailRow';
import { formatDayTitle, formatDuration, formatGoing, formatTimeRange } from '../logic/calendar';
import { eventCategoryLabels } from '../logic/eventData';
import { localIsoDate } from '../logic/demoTimeline';
import { alertBanner, eventAlertNote } from '../logic/weatherAlert';
import { canAddEventPhotos, formatCredits, formatRecapCount, hasStarted, makeEventPhotos, minuteOfDay, newPhotoKind, promoPhotos, recapPhotos } from '../logic/eventPhotos';

const hostKindNames = { student: 'Student', club: 'Club', campus: 'Campus group' } as const;

/** Swift: `struct EventPhotoItem: Identifiable`. */
export interface EventPhotoItem {
  id: string;
  url: string;
  /** Read by VoiceOver, e.g. "Photo by @mira". */
  description: string;
  /** Attribution drawn over a licensed sample photo, or null. */
  credit: string | null;
}

export interface EventDetailState {
  category: EventCategory;
  categoryLabel: string;
  title: string;
  /** "Hosted by Strawberry Creek Crew · Club" */
  hostLine: string;
  rows: DetailRowData[];
  details: string;
  goingLine: string;
  isGoing: boolean;
  /** Over already, so RSVP is hidden. */
  isPast: boolean;
  canDelete: boolean;
  /** Photos the host added to promote it. Shown at the top, before and after. */
  promoPhotos: EventPhotoItem[];
  /** The host can add promo photos (before it starts). */
  canAddPromo: boolean;
  /** Started or over, so the "From the event" section shows. */
  showsRecap: boolean;
  recapPhotos: EventPhotoItem[];
  /** "12 photos from 4 people" */
  recapCountLine: string;
  /** The host or someone who went can add recap photos. */
  canAddRecap: boolean;
  /** Under the recap section when it has no photos. */
  recapEmptyLine: string;
  /** "Photos: © Coro · CC BY-SA 3.0; …" under the recap grid, or null. */
  recapCreditLine: string | null;
}

function photoItem(photo: EventPhoto): EventPhotoItem {
  return { id: photo.id, url: photo.url, description: `Photo by @${photo.addedBy}`, credit: photo.credit };
}

function detailState(event: CampusEvent, today: string, nowMinute: number): EventDetailState {
  const rows: DetailRowData[] = [
    { id: 'when', label: 'When', value: formatDayTitle(event.date, today) },
    { id: 'time', label: 'Time', value: `${formatTimeRange(event.startMinute, event.durationMinutes)} (${formatDuration(event.durationMinutes)})` },
    { id: 'where', label: 'Where', value: event.place },
  ];
  if (event.bring) rows.push({ id: 'bring', label: 'Bring', value: event.bring });
  const started = hasStarted(event, today, nowMinute);
  const canAdd = canAddEventPhotos(event, today, nowMinute);
  const recaps = recapPhotos(event);
  return {
    category: event.category,
    categoryLabel: eventCategoryLabels[event.category],
    title: event.title,
    hostLine: `Hosted by ${event.hostName} · ${hostKindNames[event.hostKind]}`,
    rows,
    details: event.details,
    goingLine: formatGoing(event.goingCount, event.isGoing),
    isGoing: event.isGoing,
    isPast: event.date < today,
    canDelete: event.isMine,
    promoPhotos: promoPhotos(event).map(photoItem),
    canAddPromo: started ? false : canAdd,
    showsRecap: started,
    recapPhotos: recaps.map(photoItem),
    recapCountLine: formatRecapCount(recaps),
    canAddRecap: started && canAdd,
    recapEmptyLine: canAdd ? 'Add your photos so people can see how it went.' : 'No photos yet.',
    recapCreditLine: formatCredits(recaps),
  };
}

/** One event, pushed from the Events tab. Swift: `@Observable final class EventDetailViewModel` created with the event. */
export function useEventDetailViewModel(eventId: string) {
  const { state, dispatch } = useAppStore();
  const now = new Date();
  const today = localIsoDate(now);
  const nowMinute = minuteOfDay(now);
  const event = state.events.find((e) => e.id === eventId) ?? null;
  // Keep showing the event while the screen slides away after it's deleted (Swift: the view model holds its own copy).
  const shown = useRef<CampusEvent | null>(event);
  if (event) shown.current = event;

  return {
    state: {
      title: 'Event',
      event: shown.current ? detailState(shown.current, today, nowMinute) : null,
      // The alert's banner, only when it covers this event (today, before the alert ends).
      alert: shown.current && eventAlertNote(shown.current, state.campusAlert, today) ? alertBanner(state.campusAlert) : null,
    },
    actions: {
      back: () => dispatch({ type: 'pop' }),
      toggleGoing: () => dispatch({ type: 'toggleGoing', eventId }),
      /**
       * Photos picked from the library or taken with the camera: promo before the event starts, recap once it has.
       * NATIVE: `PhotosPicker`, uploaded to the shared calendar — see NATIVE_TODO.md.
       */
      addPhotos: (urls: string[]) => {
        if (!event || !canAddEventPhotos(event, today, nowMinute)) return;
        const photos = makeEventPhotos(event, urls, newPhotoKind(event, today, nowMinute), state.user.handle);
        if (photos.length > 0) dispatch({ type: 'addEventPhotos', eventId, photos });
      },
      /** NATIVE: confirm with `.confirmationDialog` before deleting — see NATIVE_TODO.md. */
      deleteEvent: () => {
        dispatch({ type: 'pop' });
        dispatch({ type: 'deleteEvent', eventId });
      },
    },
  };
}
