import { Text, VStack, ZStack } from '../primitives';
import type { QuestTheme } from '../../models/Quest';
import { spring } from '../motion';
import { BadgePatch } from './BadgePatch';

export interface QuestStoryCircleProps {
  /** e.g. "Strawberry Creek" */
  title: string;
  /** e.g. "New quest" or "2 of 4" */
  caption: string;
  theme: QuestTheme;
  /** Read by VoiceOver, e.g. "Quest: Follow Strawberry Creek, 2 of 4 spots". */
  accessibilityLabel: string;
  onTap: () => void;
}

/**
 * A quest in the feed's stories row: its badge, in full colour, where a story circle would be. The patch shape
 * sets quests apart from the round "out now" stories beside them. Swift: a `Button` in the stories `LazyHStack`.
 */
export function QuestStoryCircle({ title, caption, theme, accessibilityLabel, onTap }: QuestStoryCircleProps) {
  return (
    <VStack
      spacing="xxs"
      frame={{ width: 'outNowItemWidth' }}
      onTap={onTap}
      accessibilityLabel={accessibilityLabel}
      whileTap={{ scale: 0.94 }}
      transition={spring('snappy')}
    >
      <ZStack frame={{ width: 'outNowCircle', height: 'outNowCircle' }}>
        <BadgePatch theme={theme} size="badgeStory" isDyed />
      </ZStack>
      <VStack frame={{ maxWidth: 'infinity' }}>
        <Text style="caption2" weight="semibold" lineLimit={1} multilineTextAlignment="center">
          {title}
        </Text>
        <Text style="caption2" color="accent" lineLimit={1} multilineTextAlignment="center">
          {caption}
        </Text>
      </VStack>
    </VStack>
  );
}
