import type { UserSettings } from '../models/UserSettings';

/** Graphic photos start covered; reminders start off, since iOS asks for notification permission the first time one is turned on. */
export const defaultSettings: UserSettings = {
  sunsetReminder: false,
  eventReminders: false,
  coverGraphicPhotos: true,
};

/** Shown at the bottom of Settings. Swift: `Bundle.main.infoDictionary["CFBundleShortVersionString"]`. */
export const APP_VERSION = '0.1.0';
