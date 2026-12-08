import { HStack, Spacer, Text, ZStack } from '../primitives';
import { spring } from '../motion';

export interface StepperRowProps {
  label: string;
  value: string;
  canDecrement: boolean;
  canIncrement: boolean;
  decrementLabel: string;
  incrementLabel: string;
  onDecrement: () => void;
  onIncrement: () => void;
}

/** Label, value and round minus / plus buttons. Swift: `Stepper(value:in:step:) { LabeledContent(label, value: value) }`. */
export function StepperRow({ label, value, canDecrement, canIncrement, decrementLabel, incrementLabel, onDecrement, onIncrement }: StepperRowProps) {
  return (
    <HStack spacing="s" frame={{ maxWidth: 'infinity' }}>
      <Text style="body">{label}</Text>
      <Spacer />
      <Text style="body" weight="semibold">
        {value}
      </Text>
      <StepButton glyph="−" isEnabled={canDecrement} accessibilityLabel={decrementLabel} onTap={onDecrement} />
      <StepButton glyph="+" isEnabled={canIncrement} accessibilityLabel={incrementLabel} onTap={onIncrement} />
    </HStack>
  );
}

function StepButton({ glyph, isEnabled, accessibilityLabel, onTap }: { glyph: string; isEnabled: boolean; accessibilityLabel: string; onTap: () => void }) {
  return (
    <ZStack
      frame={{ width: 'stepperButton', height: 'stepperButton' }}
      cornerRadius="full"
      background="secondaryBackground"
      opacity={isEnabled ? 1 : 0.35}
      onTap={isEnabled ? onTap : undefined}
      accessibilityLabel={accessibilityLabel}
      whileTap={isEnabled ? { scale: 0.88 } : undefined}
      transition={spring('snappy')}
    >
      <Text style="title3" weight="regular">
        {glyph}
      </Text>
    </ZStack>
  );
}
