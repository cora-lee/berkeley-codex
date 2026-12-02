import { ScrollView, VStack, ZStack } from '../ui/primitives';
import { TopBar, TopBarSpacer } from '../ui/components/TopBar';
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
    <ZStack alignment="top" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <ScrollView>
        <VStack alignment="leading" padding={{ horizontal: 'xl', top: 's' }}>
          <TopBarSpacer />
          <VStack padding={{ leading: 'xxs' }}>
            <ProfileHeader glyph={state.user.avatarGlyph} photo={state.user.avatarPhoto} handle={state.user.handle} subtitle={state.joinedLine} />
          </VStack>
          <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'xl' }}>
            <ProgressCard progress={state.progress} />
          </VStack>
          <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'l', bottom: 'm', horizontal: 'xxs' }}>
            <SectionHeader title="Catalog" actionTitle={state.sortLabel} onAction={actions.cycleSort} />
          </VStack>
          <CodexGrid items={gridItems} onSelect={actions.openEntry} />
          <VStack frame={{ height: 'tabBarClearance' }} />
        </VStack>
      </ScrollView>
      <TopBar title={state.title} actionTitle="Camera" actionIcon="iconCamera" onAction={actions.openCamera} />
    </ZStack>
  );
}
