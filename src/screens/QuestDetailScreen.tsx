import { Divider, Text, VStack } from '../ui/primitives';
import { TopBarSpacer } from '../ui/components/TopBar';
import { TopBarScrollView } from '../ui/components/TopBarScrollView';
import { QuestHero } from '../ui/components/QuestHero';
import { QuestHeader } from '../ui/components/QuestHeader';
import { QuestSpotRow } from '../ui/components/QuestSpotRow';
import { QuestTrailEnd } from '../ui/components/QuestTrailEnd';
import { PillButton } from '../ui/components/PillButton';
import { useQuestDetailViewModel } from '../viewmodels/useQuestDetailViewModel';

/**
 * A quest's page, pushed from the stories row, a map spot or a badge on the profile: the badge it awards,
 * how far along you are, and every spot with its own camera button.
 * Swift: a `ScrollView` pushed on the tab's `NavigationStack`; the spots read like a `List` section.
 */
export function QuestDetailScreen({ questId }: { questId: string }) {
  const { state, actions } = useQuestDetailViewModel(questId);

  return (
    <TopBarScrollView onBack={actions.back} title="Quest">
      <VStack alignment="leading" spacing="none">
        <TopBarSpacer />
        {state.quest && (
          <VStack alignment="leading" spacing="xl" padding={{ horizontal: 'xl', top: 'm' }} frame={{ maxWidth: 'infinity' }}>
            <QuestHero theme={state.theme} badgeAccessibilityLabel={`${state.badgeName} badge. ${state.badgeLine}`} onBadgeTap={actions.viewBadge} />
            <QuestHeader
              isEarned={state.isEarned}
              badgeLine={state.badgeLine}
              title={state.quest.title}
              summary={state.quest.summary}
              seasonLine={state.seasonLine}
              progress={state.progress}
              progressLine={state.progressLine}
            />
            {/* The map hides quest spots under a warning, so there'd be nothing to show. */}
            <PillButton title="Show on map" size="large" fullWidth isEnabled={state.canGoOut} onTap={actions.showOnMap} />
            {state.pausedNote && (
              <Text style="footnote" color="alertSevere">
                {state.pausedNote}
              </Text>
            )}
            <VStack alignment="leading" spacing="none" frame={{ maxWidth: 'infinity' }}>
              <Text style="title3">{state.spotsTitle}</Text>
              {state.spots.map((spot, index) => (
                <VStack key={spot.id} spacing="none" frame={{ maxWidth: 'infinity' }}>
                  {index > 0 && <Divider />}
                  <QuestSpotRow
                    number={spot.number}
                    name={spot.name}
                    prompt={spot.prompt}
                    detail={spot.detail}
                    tint={state.tint}
                    photoUrl={spot.photoUrl}
                    canAddPhoto={state.canGoOut}
                    onTap={() => actions.showSpot(spot.id)}
                    onAddPhoto={() => actions.addPhoto(spot.id)}
                  />
                </VStack>
              ))}
            </VStack>
            <QuestTrailEnd theme={state.theme} line={state.trailEndLine} />
          </VStack>
        )}
        <VStack frame={{ height: 'tabBarClearance' }} />
      </VStack>
    </TopBarScrollView>
  );
}
