import { ScrollView, VStack, ZStack } from '../ui/primitives';
import { TopBar, TopBarSpacer } from '../ui/components/TopBar';
import { ProfileHeader } from '../ui/components/ProfileHeader';
import { CodexGrid } from '../ui/components/CodexGrid';
import { useCodexViewModel } from '../viewmodels/useCodexViewModel';

/** The user's codex: profile counts, then every plant as a collection card. */
export function CodexScreen() {
  const { state, actions } = useCodexViewModel();

  return (
    <ZStack alignment="top" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <ScrollView>
        <VStack alignment="leading" padding={{ horizontal: 'l', top: 's' }}>
          <TopBarSpacer />
          <ProfileHeader glyph={state.user.avatarGlyph} handle={state.user.handle} stats={state.stats} />
          <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'xl' }}>
            <CodexGrid items={state.cards} onSelect={actions.openEntry} />
          </VStack>
          <VStack frame={{ height: 'tabBarClearance' }} />
        </VStack>
      </ScrollView>
      <TopBar title={state.title} actionTitle="New post" actionIcon="iconAdd" onAction={actions.openCamera} />
    </ZStack>
  );
}
