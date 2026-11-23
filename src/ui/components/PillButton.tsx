import { HStack, Spacer, Text } from '../primitives';
import { RaisedSurface } from './RaisedSurface';

export type PillButtonVariant = 'primary' | 'secondary';
export type PillButtonSize = 'large' | 'regular';

export interface PillButtonProps {
  title: string;
  variant?: PillButtonVariant;
  size?: PillButtonSize;
  fullWidth?: boolean;
  onTap: () => void;
}

/** Capsule button. Figma: "Button / [ GET STARTED ]", "Button / OPEN CAMERA +". */
export function PillButton({ title, variant = 'primary', size = 'regular', fullWidth = false, onTap }: PillButtonProps) {
  const isPrimary = variant === 'primary';
  return (
    <RaisedSurface
      cornerRadius="full"
      background={isPrimary ? 'accent' : 'background'}
      frame={fullWidth ? { maxWidth: 'infinity' } : undefined}
      onTap={onTap}
      accessibilityLabel={title}
    >
      <HStack
        frame={{ maxWidth: 'infinity' }}
        padding={size === 'large' ? { vertical: 'l', horizontal: 'l' } : { vertical: 's', horizontal: 'l' }}
      >
        <Spacer />
        <Text
          style={size === 'large' ? 'subheadline' : 'caption'}
          tracking="button"
          color={isPrimary ? 'onAccent' : 'primary'}
          lineLimit={1}
        >
          {title}
        </Text>
        <Spacer />
      </HStack>
    </RaisedSurface>
  );
}
