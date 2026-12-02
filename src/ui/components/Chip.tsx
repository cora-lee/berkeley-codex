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
      background={isFilled ? 'primary' : 'secondaryBackground'}
      onTap={onTap}
    >
      <HStack padding={size === 'small' ? { vertical: 'xxs', horizontal: 'm' } : { vertical: 'xxxs', horizontal: 's' }}>
        <Text style="caption" weight="semibold" color={isFilled ? 'background' : 'primary'} lineLimit={1}>
          {title}
        </Text>
      </HStack>
    </RaisedSurface>
  );
}
