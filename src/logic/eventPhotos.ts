import type { CampusEvent, EventPhoto, EventPhotoKind } from '../models/CampusEvent';

/** Most promo photos an event can carry; recaps have no limit. */
export const MAX_PROMO_PHOTOS = 6;

/** Started (or over), so new photos document it instead of promoting it. `nowMinute` is minutes after local midnight. */
export function hasStarted(event: Pick<CampusEvent, 'date' | 'startMinute'>, today: string, nowMinute: number): boolean {
  return event.date < today || (event.date === today && nowMinute >= event.startMinute);
}

export function newPhotoKind(event: CampusEvent, today: string, nowMinute: number): EventPhotoKind {
  return hasStarted(event, today, nowMinute) ? 'recap' : 'promo';
}

/** Before it starts only the host can add photos, to promote it; afterwards the host and anyone who went can, to document it. */
export function canAddEventPhotos(event: CampusEvent, today: string, nowMinute: number): boolean {
  if (hasStarted(event, today, nowMinute)) return event.isMine || event.isGoing;
  return event.isMine && promoPhotos(event).length < MAX_PROMO_PHOTOS;
}

export function promoPhotos(event: CampusEvent): EventPhoto[] {
  return event.photos.filter((photo) => photo.kind === 'promo');
}

export function recapPhotos(event: CampusEvent): EventPhoto[] {
  return event.photos.filter((photo) => photo.kind === 'recap');
}

/** New photos for an event, numbered after the ones it already has. Promo photos stop at the limit. */
export function makeEventPhotos(event: CampusEvent, urls: string[], kind: EventPhotoKind, addedBy: string): EventPhoto[] {
  const room = kind === 'promo' ? Math.max(0, MAX_PROMO_PHOTOS - promoPhotos(event).length) : urls.length;
  return urls.slice(0, room).map((url, index) => ({
    id: `${event.id}-photo-${event.photos.length + index + 1}`,
    url,
    kind,
    addedBy,
    credit: null,
  }));
}

/** "12 photos from 4 people", "1 photo", or "" when there are none. */
export function formatRecapCount(photos: EventPhoto[]): string {
  if (photos.length === 0) return '';
  const count = photos.length === 1 ? '1 photo' : `${photos.length} photos`;
  const people = new Set(photos.map((photo) => photo.addedBy)).size;
  return people > 1 ? `${count} from ${people} people` : count;
}

/** Every distinct credit on these photos, joined for one line under a grid: "Photos: © Coro · CC BY-SA 3.0; …". */
export function formatCredits(photos: EventPhoto[]): string | null {
  const credits = [...new Set(photos.flatMap((photo) => (photo.credit ? [photo.credit] : [])))];
  return credits.length > 0 ? `Photos: ${credits.join('; ')}` : null;
}

/** Minutes after local midnight. Swift: `Calendar.current.dateComponents([.hour, .minute], from: .now)`. */
export function minuteOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}
