import { Text, VStack } from '../primitives';
import { spring } from '../motion';
import type { QuestTheme } from '../../models/Quest';
import { BadgePatch } from './BadgePatch';

export interface QuestBadgePinProps {
  theme: QuestTheme;
  /** Under the patch: "creek walk · 2/4" */
  caption: string;
  isSelected: boolean;
  /** "Follow Strawberry Creek. 2 of 4 spots." */
  accessibilityLabel: string;
  onTap: () => void;
}

/**
 * EXPLORATION: a quest you could do, pinned where it starts as its own badge, undyed until it's earned, so the map
 * shows what's on offer and what you'd win. Swift: an `Annotation` with a `BadgePatch` and a caption under it.
 */
export function QuestBadgePin({ theme, caption, isSelected, accessibilityLabel, onTap }: QuestBadgePinProps) {
  return (
    <VStack
      spacing="xxxs"
      onTap={onTap}
      accessibilityLabel={accessibilityLabel}
      initial={false}
      animate={{ scale: isSelected ? 1.18 : 1 }}
      transition={spring('bouncy')}
    >
      <BadgePatch theme={theme} size="badgeSmall" isDyed={isSelected} />
      <Text style="caption2" color="ink" halo="paper" lineLimit={1}>
        {caption}
      </Text>
    </VStack>
  );
}
