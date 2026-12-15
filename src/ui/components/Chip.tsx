import { HStack, Text } from '../primitives';
import { spring } from '../motion';

export type ChipVariant = 'filled' | 'outline';
export type ChipSize = 'small' | 'mini';

export interface ChipProps {
  title: string;
  variant?: ChipVariant;
  size?: ChipSize;
  onTap?: () => void;
}

/** Small capsule tag: a drawn ink outline on paper (reads on photos too), or filled ink. Figma: "Chip / ✓ in your codex"; "Button / #003", "Button / NEW ENTRY ✦", "Button / LEAF · DETECTED". */
export function Chip({ title, variant = 'outline', size = 'small', onTap }: ChipProps) {
  const isFilled = variant === 'filled';
  return (
    <HStack
      padding={size === 'small' ? { vertical: 'xs', horizontal: 'm' } : { vertical: 'xxxs', horizontal: 's' }}
      cornerRadius="full"
      background={isFilled ? 'accent' : 'background'}
      drawn
      stroke={isFilled ? undefined : { color: 'primary', width: 'regular' }}
      onTap={onTap}
      whileTap={onTap ? { scale: 0.95 } : undefined}
      transition={spring('snappy')}
    >
      <Text style="caption" color={isFilled ? 'onAccent' : 'primary'} textCase="lowercase" lineLimit={1}>
        {title}
      </Text>
    </HStack>
  );
}
