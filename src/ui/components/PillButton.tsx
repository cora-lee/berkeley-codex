import { HStack, Spacer, Text } from '../primitives';
import { spring } from '../motion';

export type PillButtonVariant = 'primary' | 'secondary';
export type PillButtonSize = 'large' | 'regular';

export interface PillButtonProps {
  title: string;
  variant?: PillButtonVariant;
  size?: PillButtonSize;
  fullWidth?: boolean;
  /** False fades the button and ignores taps. Swift: `.disabled(!isEnabled)`. */
  isEnabled?: boolean;
  onTap: () => void;
}

/**
 * Figma "Ink Blue on Paper" buttons: primary is a hand-drawn ink box with a paper label (one per screen),
 * secondary is a drawn ink outline. Labels are set in the hand, lowercase.
 */
export function PillButton({ title, variant = 'primary', size = 'regular', fullWidth = false, isEnabled = true, onTap }: PillButtonProps) {
  const isPrimary = variant === 'primary';
  return (
    <HStack
      frame={fullWidth ? { maxWidth: 'infinity' } : undefined}
      padding={size === 'large' ? { vertical: 'l', horizontal: 'xl' } : { vertical: 's', horizontal: 'l' }}
      background={isPrimary ? (isEnabled ? 'accent' : 'secondaryBackground') : undefined}
      drawn={isPrimary}
      stroke={isPrimary ? undefined : { color: isEnabled ? 'primary' : 'tertiary', width: 'regular' }}
      cornerRadius="m"
      onTap={isEnabled ? onTap : undefined}
      accessibilityLabel={title}
      whileTap={isEnabled ? { scale: 0.97 } : undefined}
      transition={spring('snappy')}
    >
      {fullWidth && <Spacer />}
      <Text
        style="headline"
        textCase="lowercase"
        color={!isEnabled ? 'tertiary' : isPrimary ? 'onAccent' : 'primary'}
        lineLimit={1}
      >
        {title}
      </Text>
      {fullWidth && <Spacer />}
    </HStack>
  );
}
