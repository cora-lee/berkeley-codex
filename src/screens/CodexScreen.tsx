import { Text, VStack } from '../ui/primitives';
import { TopBarSpacer } from '../ui/components/TopBar';
import { TopBarScrollView } from '../ui/components/TopBarScrollView';
import { ProfileHeader } from '../ui/components/ProfileHeader';
import { ProgressCard } from '../ui/components/ProgressCard';
import { BadgeShelf } from '../ui/components/BadgeShelf';
import { ProfileSectionTabs } from '../ui/components/ProfileSectionTabs';
import { SectionHeader } from '../ui/components/SectionHeader';
import { CodexGrid } from '../ui/components/CodexGrid';
import { MaintenanceRow } from '../ui/components/MaintenanceRow';
import { EventRow } from '../ui/components/EventRow';
import { EmptyStateCard } from '../ui/components/EmptyStateCard';
import { useCodexViewModel } from '../viewmodels/useCodexViewModel';

/**
 * Figma: "PROFILE" — the user's codex and quest badges, plus the maintenance requests they sent and the events they're going to.
 * Swift: `ScrollView { VStack { header; progress; badges; tabs; switch section { … } } }`.
 */
export function CodexScreen() {
  const { state, actions } = useCodexViewModel();

  return (
    <TopBarScrollView
      title={state.title}
      secondaryIcon="iconSettings"
      secondaryLabel="Settings"
      onSecondary={actions.openSettings}
    >
      <VStack alignment="leading" spacing="none" padding={{ top: 's' }}>
        <TopBarSpacer />
        <VStack alignment="leading" padding={{ horizontal: 'xl' }} frame={{ maxWidth: 'infinity' }}>
          <VStack padding={{ leading: 'xxs' }}>
            <ProfileHeader glyph={state.user.avatarGlyph} photo={state.user.avatarPhoto} handle={state.user.handle} subtitle={state.joinedLine} />
          </VStack>
          <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'xl' }}>
            <ProgressCard progress={state.progress} caption={state.progressCaption} />
          </VStack>
        </VStack>

        {/* Full width so the badges scroll edge to edge, like the tabs below. */}
        <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'xl' }}>
          <BadgeShelf title={state.badgesTitle} countLine={state.badgesCountLine} items={state.badges} inset="xl" onSelect={actions.openBadge} />
        </VStack>

        {/* Full width so the tabs scroll edge to edge; their content inset lines up with the cards. */}
        <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'xl' }}>
          <ProfileSectionTabs tabs={state.tabs} selected={state.section} onSelect={actions.selectSection} />
        </VStack>

        <VStack alignment="leading" spacing="s" padding={{ horizontal: 'xl', top: 'm' }} frame={{ maxWidth: 'infinity' }}>
          {state.isCollection && (
            <>
              <VStack frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'xxs' }}>
                <SectionHeader title={state.collectionLine} actionTitle={state.sortLabel} onAction={actions.cycleSort} />
              </VStack>
              <CodexGrid key={state.section} items={state.gridItems} onSelect={actions.openEntry} />
            </>
          )}

          {state.section === 'maintenance' &&
            (state.maintenanceRows.length > 0 ? (
              <>
                <VStack padding={{ horizontal: 'xxs' }}>
                  <Text style="footnote" color="secondary">
                    {state.maintenanceSummary}
                  </Text>
                </VStack>
                {state.maintenanceRows.map(({ id, destination, ...row }) => (
                  <MaintenanceRow key={id} {...row} onTap={() => actions.openMaintenance(destination)} />
                ))}
              </>
            ) : (
              <EmptyStateCard message={state.maintenanceEmptyLine} actionTitle="Open map" onAction={actions.openMap} />
            ))}

          {state.section === 'events' &&
            (state.upcomingEvents.length + state.pastEvents.length > 0 ? (
              <>
                {state.upcomingEvents.length > 0 && <Text style="title3">Coming up</Text>}
                {state.upcomingEvents.map((row) => (
                  <EventRow key={row.id} {...row} leadingStyle="date" onTap={() => actions.openEvent(row.id)} />
                ))}
                {state.pastEvents.length > 0 && (
                  <VStack padding={{ top: state.upcomingEvents.length > 0 ? 'm' : 'none' }}>
                    <Text style="title3">Been to</Text>
                  </VStack>
                )}
                {state.pastEvents.map((row) => (
                  <EventRow key={row.id} {...row} leadingStyle="date" onTap={() => actions.openEvent(row.id)} />
                ))}
              </>
            ) : (
              <EmptyStateCard message={state.eventsEmptyLine} actionTitle="Find an event" onAction={actions.openEvents} />
            ))}
        </VStack>
        <VStack frame={{ height: 'tabBarClearance' }} />
      </VStack>
    </TopBarScrollView>
  );
}
