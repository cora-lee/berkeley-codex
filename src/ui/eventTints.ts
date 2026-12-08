import type { EventCategory } from '../models/CampusEvent';
import type { ColorToken } from './tokens';

/** Colour for each event category. Swift: `extension EventCategory { var tint: Color }`. */
export const eventTint: Record<EventCategory, ColorToken> = {
  restoration: 'eventRestoration',
  cleanup: 'eventCleanup',
  walk: 'eventWalk',
  workshop: 'eventWorkshop',
  talk: 'eventTalk',
  survey: 'eventSurvey',
};
