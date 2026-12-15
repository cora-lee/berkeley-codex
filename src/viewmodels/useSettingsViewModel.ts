import { useAppStore } from './AppStore';
import { APP_VERSION } from '../logic/settings';
import type { SettingToggle, UserSettings } from '../models/UserSettings';

/** One on / off row. Swift: `struct SettingRow: Identifiable { let id: SettingToggle; … }`. */
export interface SettingRowState {
  id: SettingToggle;
  title: string;
  subtitle: string | null;
  isOn: boolean;
}

/** One group of rows. Swift: a `Section` in the settings `Form`. */
export interface SettingSectionState {
  id: string;
  title: string;
  footer: string;
  rows: SettingRowState[];
}

function row(settings: UserSettings, id: SettingToggle, title: string, subtitle: string | null): SettingRowState {
  return { id, title, subtitle, isOn: settings[id] };
}

/** The Settings screen, pushed from My Fawns. Swift: `@Observable final class SettingsViewModel`. */
export function useSettingsViewModel() {
  const { state, dispatch } = useAppStore();
  const { settings } = state;

  const sections: SettingSectionState[] = [
    {
      id: 'notifications',
      title: 'Notifications',
      footer: 'Fawn asks the first time you turn one on.',
      rows: [
        row(settings, 'sunsetReminder', 'Sunset reminder', '15 minutes before sunset, when posting opens'),
        row(settings, 'eventReminders', 'Event reminders', "The morning of events you're going to"),
      ],
    },
    {
      id: 'photos',
      title: 'Photos',
      footer: 'Predation and injured or dead animals stay blurred until you tap Show photo.',
      rows: [row(settings, 'coverGraphicPhotos', 'Cover graphic photos', null)],
    },
  ];

  return {
    state: {
      title: 'Settings',
      sections,
      accountTitle: 'Account',
      signedInLine: `Signed in as @${state.user.handle}`,
      versionLine: `Fawn ${APP_VERSION}`,
    },
    actions: {
      back: () => dispatch({ type: 'pop' }),
      setToggle: (setting: SettingToggle, isOn: boolean) => dispatch({ type: 'setSetting', setting, isOn }),
      signOut: () => dispatch({ type: 'signOut' }),
    },
  };
}
