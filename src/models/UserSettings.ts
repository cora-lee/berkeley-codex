/**
 * The few things a student can change about the app. Kept on the device, so they outlive a sign-out.
 * Swift: `struct UserSettings: Codable` stored with `@AppStorage`.
 */
export interface UserSettings {
  /** A notification 15 minutes before sunset, when posting opens. */
  sunsetReminder: boolean;
  /** A notification the morning of an event the student is going to. */
  eventReminders: boolean;
  /** Blur photos of predation, dead or injured animals until the viewer taps Show photo. */
  coverGraphicPhotos: boolean;
}

/** One on / off setting. Swift: `enum SettingToggle: String, CaseIterable { case sunsetReminder, eventReminders, coverGraphicPhotos }`. */
export type SettingToggle = keyof UserSettings;
