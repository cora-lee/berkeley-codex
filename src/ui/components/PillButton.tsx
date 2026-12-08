import { HStack, Spacer, Text } from '../primitives';
import { RaisedSurface } from './RaisedSurface';

export type PillButtonVariant = 'primary' | 'secondary';
export type PillButtonSize = 'large' | 'regular';

export interface PillButtonProps {
  title: string;
  variant?: PillButtonVariant;
  size?: PillButtonSize;
  fullWidth?: boolean;
  /** False greys the title and ignores taps. Swift: `.disabled(!isEnabled)`. */
  isEnabled?: boolean;
  onTap: () => void;
}

/** Instagram-style button: blue filled (primary) or light gray (secondary), 8pt corners. */
export function PillButton({ title, variant = 'primary', size = 'regular', fullWidth = false, isEnabled = true, onTap }: PillButtonProps) {
  const isPrimary = variant === 'primary';
  return (
    <RaisedSurface
      cornerRadius="button"
      background={isPrimary ? 'accent' : 'secondaryBackground'}
      frame={fullWidth ? { maxWidth: 'infinity' } : undefined}
      onTap={isEnabled ? onTap : undefined}
      accessibilityLabel={title}
    >
      <HStack
        frame={{ maxWidth: 'infinity' }}
        padding={size === 'large' ? { vertical: 'm', horizontal: 'l' } : { vertical: 's', horizontal: 'l' }}
      >
        <Spacer />
        <Text
          style={size === 'large' ? 'headline' : 'subheadline'}
          weight="semibold"
          color={!isEnabled ? 'tertiary' : isPrimary ? 'onAccent' : 'primary'}
          lineLimit={1}
        >
          {title}
        </Text>
        <Spacer />
      </HStack>
    </RaisedSurface>
  );
}
