import { Text, VStack } from '../primitives';
import type { QuestTheme } from '../../models/Quest';
import { spring } from '../motion';
import { BadgePatch } from './BadgePatch';

export interface BadgeAwardViewProps {
  theme: QuestTheme;
  /** "Badge earned" when it was just awarded, or "Your badge" when opened from the profile. */
  eyebrow: string;
  name: string;
  citation: string;
  /** "Follow Strawberry Creek · Oct 18, 2026" */
  footnote: string;
  /** Just earned: the patch drops in with a bounce and a turn, like it's being sewn on. */
  celebrates: boolean;
}

/**
 * A badge held up full screen, over the dimmed app. Swift: the content of the badge overlay,
 * with the patch's entrance as `.transition(.scale.combined(with: .rotation))` on a bouncy spring.
 */
export function BadgeAwardView({ theme, eyebrow, name, citation, footnote, celebrates }: BadgeAwardViewProps) {
  return (
    <VStack spacing="xl" padding={{ horizontal: 'xxl' }}>
      <VStack
        initial={celebrates ? { scale: 0.4, rotate: -24, opacity: 0 } : false}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={spring(celebrates ? 'bouncy' : 'card')}
      >
        <BadgePatch theme={theme} size="badgeAward" isDyed accessibilityLabel={`${name} badge`} />
      </VStack>
      <VStack spacing="xs">
        <Text style="caption" tracking="label" color="overlayText">
          {eyebrow}
        </Text>
        <Text style="largeTitle" color="overlayText" multilineTextAlignment="center">
          {name}
        </Text>
        <Text style="body" color="overlayText" multilineTextAlignment="center">
          {citation}
        </Text>
        <Text style="footnote" color="overlayText" opacity={0.7} multilineTextAlignment="center">
          {footnote}
        </Text>
      </VStack>
    </VStack>
  );
}
