import { Text, VStack } from '../primitives';
import type { QuestTheme } from '../../models/Quest';
import { spring } from '../motion';
import { BadgePatch } from './BadgePatch';

export interface BadgeShelfItemProps {
  name: string;
  theme: QuestTheme;
  isEarned: boolean;
  /** "Oct 2026" once earned; "2 of 4" or "Not started" until then. */
  caption: string;
  onTap: () => void;
}

/** One badge on the profile shelf: the patch (undyed until earned), its name and a caption. Swift: a `Button`. */
export function BadgeShelfItem({ name, theme, isEarned, caption, onTap }: BadgeShelfItemProps) {
  return (
    <VStack
      spacing="xs"
      frame={{ width: 'badgeShelfItemWidth' }}
      onTap={onTap}
      accessibilityLabel={`${name} badge, ${isEarned ? `earned ${caption}` : caption}`}
      whileTap={{ scale: 0.94 }}
      transition={spring('snappy')}
    >
      <BadgePatch theme={theme} size="badgeShelf" isDyed={isEarned} />
      <VStack spacing="none" frame={{ maxWidth: 'infinity' }}>
        <Text style="caption" weight="semibold" color={isEarned ? 'primary' : 'secondary'} lineLimit={1} multilineTextAlignment="center">
          {name}
        </Text>
        <Text style="caption2" color={isEarned ? 'secondary' : 'tertiary'} lineLimit={1} multilineTextAlignment="center">
          {caption}
        </Text>
      </VStack>
    </VStack>
  );
}
