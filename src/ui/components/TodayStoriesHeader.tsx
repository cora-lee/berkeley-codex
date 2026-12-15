import { Divider, Text, VStack } from '../primitives';
import type { TodaySky } from '../../models/Seasonality';
import { TodayConditionsCard } from './TodayConditionsCard';
import type { OutNowCircleData } from './OutNowCircle';
import { StoriesRow, type QuestStoryData } from './StoriesRow';

export interface TodayStoriesHeaderProps {
  /** e.g. "Rainy season until the end of February". */
  season: string;
  /** e.g. "54° and drizzling". */
  conditions: string;
  /** Time of day, weather and season, for the pixel scene. */
  sky: TodaySky;
  /** A button in the scene, e.g. "add yours" while sunset posting is open. Null hides it. */
  actionTitle: string | null;
  onAction: () => void;
  /** Encouragement to go out, e.g. "It's wet out, so the Pacific chorus frog or banana slug may come out." */
  headline: string;
  /** Quests on offer, leading the stories row. Empty under a weather warning, like `items`. */
  quests: QuestStoryData[];
  /** Empty (with no quests either) hides the row, e.g. under a weather warning, when nothing should invite a walk. */
  items: OutNowCircleData[];
  onSelectQuest: (questId: string) => void;
  onSelect: (targetId: string) => void;
}

/**
 * Top of the feed: today's season and weather as a little animated pixel scene, a line nudging you to go out and look, then quests and what is out
 * now in the stories slot, closed by a divider into the posts. Placed full width so the circles scroll edge to edge; it insets its own text.
 * Swift: `VStack(alignment: .leading) { TodayConditionsCard; Text(headline); StoriesRow }` as the feed's first row.
 */
export function TodayStoriesHeader({ season, conditions, sky, actionTitle, onAction, headline, quests, items, onSelectQuest, onSelect }: TodayStoriesHeaderProps) {
  return (
    <VStack alignment="leading" spacing="m" frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="m" padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
        <TodayConditionsCard today={sky} season={season} conditions={conditions} actionTitle={actionTitle} onAction={onAction} />
        <Text style="callout">{headline}</Text>
      </VStack>
      {quests.length + items.length > 0 && (
        <StoriesRow quests={quests} outNow={items} inset="m" onSelectQuest={onSelectQuest} onSelectOutNow={onSelect} />
      )}
      <VStack padding={{ top: 'xs' }} frame={{ maxWidth: 'infinity' }}>
        <Divider />
      </VStack>
    </VStack>
  );
}
