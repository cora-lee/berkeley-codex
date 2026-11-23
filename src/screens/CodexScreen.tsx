import { SafeAreaInset, ScrollView, VStack } from '../ui/primitives';
import { ScreenHeader } from '../ui/components/ScreenHeader';
import { ProfileHeader } from '../ui/components/ProfileHeader';
import { ProgressCard } from '../ui/components/ProgressCard';
import { SectionHeader } from '../ui/components/SectionHeader';
import { CodexGrid } from '../ui/components/CodexGrid';
import { formatCodexNumber } from '../logic/codex';
import { useCodexViewModel } from '../viewmodels/useCodexViewModel';

/** Figma: "PROFILE" — the user's codex. */
export function CodexScreen() {
  const { state, actions } = useCodexViewModel();
  const gridItems = state.items.map(({ entry, species }) => ({
    id: entry.id,
    speciesId: species.id,
    numberLabel: formatCodexNumber(species.number),
    status: entry.status,
    glyph: species.glyph,
  }));

  return (
    <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <SafeAreaInset edge="top" />
      <ScreenHeader title={state.title} actionTitle="OPEN CAMERA +" onAction={actions.openCamera} />
      <ScrollView>
        <VStack alignment="leading" padding={{ horizontal: 'xl', top: 'l' }}>
          <VStack padding={{ leading: 'xxs' }}>
            <ProfileHeader glyph={state.user.avatarGlyph} handle={state.user.handle} subtitle={state.joinedLine} />
          </VStack>
          <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'xl' }}>
            <ProgressCard progress={state.progress} />
          </VStack>
          <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'l', bottom: 'm', horizontal: 'xxs' }}>
            <SectionHeader title="CATALOG" actionTitle={state.sortLabel} onAction={actions.cycleSort} />
          </VStack>
          <CodexGrid items={gridItems} onSelect={actions.openEntry} />
          <VStack frame={{ height: 'tabBarClearance' }} />
        </VStack>
      </ScrollView>
    </VStack>
  );
}
