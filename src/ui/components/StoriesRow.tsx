import { Divider, HStack, ScrollView } from '../primitives';
import type { SpacingToken } from '../tokens';
import type { QuestTheme } from '../../models/Quest';
import { OutNowCircle, type OutNowCircleData } from './OutNowCircle';
import { QuestStoryCircle } from './QuestStoryCircle';

/** A quest in the stories row. Swift: `struct QuestStoryModel: Identifiable`. */
export interface QuestStoryData {
  id: string;
  title: string;
  caption: string;
  theme: QuestTheme;
  /** Not started yet: sparkles twinkle around its badge. */
  isNew: boolean;
  accessibilityLabel: string;
}

export interface StoriesRowProps {
  /** Quests under way, then new ones. They lead the row. */
  quests: QuestStoryData[];
  outNow: OutNowCircleData[];
  /** Leading / trailing inset of the scrolling content, so the first circle lines up with the text above. */
  inset: SpacingToken;
  onSelectQuest: (questId: string) => void;
  onSelectOutNow: (targetId: string) => void;
}

/**
 * The feed's stories slot, scrolling sideways: quests first, a hairline, then what's out on campus now.
 * Swift: `ScrollView(.horizontal) { LazyHStack { ForEach(quests) …; Divider(); ForEach(outNow) … } }.contentMargins(.horizontal, inset)`.
 */
export function StoriesRow({ quests, outNow, inset, onSelectQuest, onSelectOutNow }: StoriesRowProps) {
  return (
    <ScrollView axis="horizontal">
      <HStack alignment="top" spacing="xs" padding={{ horizontal: inset }}>
        {quests.map((quest) => (
          <QuestStoryCircle
            key={quest.id}
            title={quest.title}
            caption={quest.caption}
            theme={quest.theme}
            isNew={quest.isNew}
            accessibilityLabel={quest.accessibilityLabel}
            onTap={() => onSelectQuest(quest.id)}
          />
        ))}
        {quests.length > 0 && outNow.length > 0 && (
          // Inside an HStack the divider runs vertically, like SwiftUI's.
          <HStack frame={{ height: 'outNowCircle' }} padding={{ horizontal: 'xxs', vertical: 's' }}>
            <Divider />
          </HStack>
        )}
        {outNow.map((item) => (
          <OutNowCircle
            key={item.id}
            title={item.title}
            caption={item.caption}
            phase={item.phase}
            photoUrl={item.photoUrl}
            art={item.art}
            isCollected={item.isCollected}
            onTap={() => onSelectOutNow(item.targetId)}
          />
        ))}
      </HStack>
    </ScrollView>
  );
}
