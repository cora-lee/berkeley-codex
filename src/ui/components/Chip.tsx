import { HStack, Text } from '../primitives';
import { RaisedSurface } from './RaisedSurface';

export type ChipVariant = 'filled' | 'outline';
export type ChipSize = 'small' | 'mini';

export interface ChipProps {
  title: string;
  variant?: ChipVariant;
  size?: ChipSize;
  onTap?: () => void;
}

/** Small capsule tag. Figma: "Button / #003", "Button / NEW ENTRY ✦", "Button / LEAF · DETECTED". */
export function Chip({ title, variant = 'outline', size = 'small', onTap }: ChipProps) {
  const isFilled = variant === 'filled';
  return (
    <RaisedSurface
      cornerRadius="full"
      elevation="low"
      background={isFilled ? 'accent' : 'background'}
      onTap={onTap}
    >
      <HStack padding={size === 'small' ? { vertical: 'xxs', horizontal: 's' } : { vertical: 'xxxs', horizontal: 's' }}>
        <Text style="caption2" tracking="button" color={isFilled ? 'onAccent' : 'primary'} lineLimit={1}>
          {title}
        </Text>
      </HStack>
    </RaisedSurface>
  );
}
