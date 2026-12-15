import { Fragment } from 'react';
import { Divider, Text, VStack } from '../ui/primitives';
import { TopBarSpacer } from '../ui/components/TopBar';
import { TopBarScrollView } from '../ui/components/TopBarScrollView';
import { FormSection } from '../ui/components/FormSection';
import { ToggleRow } from '../ui/components/ToggleRow';
import { FormButtonRow } from '../ui/components/FormButtonRow';
import { useSettingsViewModel } from '../viewmodels/useSettingsViewModel';

/**
 * A short list of settings: reminders, covering graphic photos, and signing out.
 * Swift: `Form { Section { Toggle … } … }` pushed on the profile's `NavigationStack`, `.navigationTitle("Settings")`.
 */
export function SettingsScreen() {
  const { state, actions } = useSettingsViewModel();

  return (
    <TopBarScrollView onBack={actions.back} title={state.title}>
      <VStack alignment="leading" spacing="none">
        <TopBarSpacer />
        <VStack spacing="xxl" padding={{ horizontal: 'xl', top: 's', bottom: 'xxxl' }} frame={{ maxWidth: 'infinity' }}>
          {state.sections.map((section) => (
            <FormSection key={section.id} title={section.title} footer={section.footer}>
              {/* NATIVE: turning on a reminder asks UNUserNotificationCenter for permission — see NATIVE_TODO.md */}
              {section.rows.map((row, index) => (
                <Fragment key={row.id}>
                  {index > 0 && <Divider />}
                  <ToggleRow title={row.title} subtitle={row.subtitle ?? undefined} isOn={row.isOn} onChange={(isOn) => actions.setToggle(row.id, isOn)} />
                </Fragment>
              ))}
            </FormSection>
          ))}

          <FormSection title={state.accountTitle} footer={state.signedInLine}>
            {/* NATIVE: `.confirmationDialog` ("Sign out of Fawn?") before signing out — see NATIVE_TODO.md */}
            <FormButtonRow title="Sign out" role="destructive" onTap={actions.signOut} />
          </FormSection>

          <Text style="footnote" color="tertiary">
            {state.versionLine}
          </Text>
        </VStack>
      </VStack>
    </TopBarScrollView>
  );
}
