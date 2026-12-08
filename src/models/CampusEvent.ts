/**
 * What kind of nature or restoration event it is. Drives the colour dot on the calendar and the filter chips.
 * Swift: `enum EventCategory: String, CaseIterable { case restoration, cleanup, walk, workshop, talk, survey }`
 */
export type EventCategory = 'restoration' | 'cleanup' | 'walk' | 'workshop' | 'talk' | 'survey';

/**
 * Who is putting the event on: a single student, a student club, or a campus group (Grounds, the Botanical Garden).
 * Swift: `enum EventHostKind: String, CaseIterable { case student, club, campus }`
 */
export type EventHostKind = 'student' | 'club' | 'campus';

/**
 * Why a photo is on an event: added before it starts to promote it, or once it has started to document it.
 * Swift: `enum EventPhotoKind: String { case promo, recap }`
 */
export type EventPhotoKind = 'promo' | 'recap';

/** A photo on an event. Swift: `struct EventPhoto: Identifiable, Hashable`. */
export interface EventPhoto {
  id: string;
  /** Data URL in the prototype. Swift: the uploaded photo's remote `URL`. */
  url: string;
  kind: EventPhotoKind;
  /** Handle of the student who added it, without the "@". */
  addedBy: string;
  /** Attribution shown over a licensed sample photo ("© Author · CC BY 2.0"); null for photos students take. */
  credit: string | null;
}

/**
 * A nature or restoration event on campus that a student, club or campus group posted to the shared calendar.
 * Swift: `struct CampusEvent: Identifiable, Hashable`.
 */
export interface CampusEvent {
  id: string;
  title: string;
  category: EventCategory;
  hostKind: EventHostKind;
  /** Club or group name, or the student's handle. */
  hostName: string;
  /** Local calendar day, `YYYY-MM-DD`. Swift: the day part of `startDate: Date`. */
  date: string;
  /** Minutes after midnight, local time. Swift: the time part of `startDate: Date`. */
  startMinute: number;
  /** Swift: `duration: Duration` (or an `endDate`). */
  durationMinutes: number;
  /** Where to meet, e.g. "Grinnell Natural Area, by the footbridge". */
  place: string;
  details: string;
  /** What to bring, or null when nothing is needed. */
  bring: string | null;
  goingCount: number;
  isGoing: boolean;
  /** Posted by the signed-in student, so they can delete it. Swift: `hostId == currentUser.id`. */
  isMine: boolean;
  /** Promo photos from the host, then recap photos from the host and people who went, oldest first. */
  photos: EventPhoto[];
}

/**
 * The new-event form while it is being filled in. Every field always has a value, so the form never holds optionals.
 * Swift: `struct CampusEventDraft`, held by `EventComposerViewModel`.
 */
export interface CampusEventDraft {
  title: string;
  category: EventCategory;
  hostKind: EventHostKind;
  /** Ignored when `hostKind` is `student`: the event is posted under the student's handle. */
  hostName: string;
  date: string;
  startMinute: number;
  durationMinutes: number;
  place: string;
  details: string;
  /** Photos to promote the event, picked in the form. Data URLs in the prototype. */
  photoUrls: string[];
}

/**
 * One cell in a month grid. Leading and trailing cells that pad the first and last weeks have no date.
 * Swift: `struct CalendarDay: Identifiable { let id: String; let date: Date? }`
 */
export interface CalendarDay {
  id: string;
  /** `YYYY-MM-DD`, or null for a padding cell. */
  date: string | null;
  dayNumber: number | null;
}

/** A month on the calendar. Swift: `struct CalendarMonth: Hashable { let year: Int; let month: Int }` */
export interface CalendarMonth {
  year: number;
  /** 1 … 12 */
  month: number;
}
