import { useState } from 'react';
import { ScrollView, VStack, ZStack } from '../ui/primitives';
import { TopBar, TopBarSpacer } from '../ui/components/TopBar';
import { ProfileHeader } from '../ui/components/ProfileHeader';
import { ProgressCard } from '../ui/components/ProgressCard';
import { KingdomTabs } from '../ui/components/KingdomTabs';
import { CodexGrid } from '../ui/components/CodexGrid';
import { useCodexViewModel } from '../viewmodels/useCodexViewModel';

/** Figma: "PROFILE" — the user's codex. */
export function CodexScreen() {
  const { state, actions } = useCodexViewModel();
  const [isScrolled, setIsScrolled] = useState(false);

  return (
    <ZStack alignment="top" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <ScrollView onScrolledChange={setIsScrolled}>
        <VStack alignment="leading" padding={{ horizontal: 'xl', top: 's' }}>
          <TopBarSpacer />
          <VStack padding={{ leading: 'xxs' }}>
            <ProfileHeader glyph={state.user.avatarGlyph} photo={state.user.avatarPhoto} handle={state.user.handle} subtitle={state.joinedLine} />
          </VStack>
          <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'xl' }}>
            <ProgressCard progress={state.progress} caption={state.progressCaption} />
          </VStack>
          <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'l', bottom: 'm', horizontal: 'xxs' }}>
            <KingdomTabs
              tabs={state.tabs}
              selected={state.kingdom}
              onSelect={actions.selectKingdom}
              sortTitle={state.sortLabel}
              onSort={actions.cycleSort}
            />
          </VStack>
          <CodexGrid key={state.kingdom} items={state.gridItems} onSelect={actions.openEntry} />
          <VStack frame={{ height: 'tabBarClearance' }} />
        </VStack>
      </ScrollView>
      <TopBar isScrolled={isScrolled} title={state.title} actionTitle="Camera" actionIcon="iconCamera" onAction={actions.openCamera} />
    </ZStack>
  );
}
