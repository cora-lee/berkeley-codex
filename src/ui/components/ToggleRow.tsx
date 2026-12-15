import { HStack, Text, VStack, ZStack } from '../primitives';
import { spring } from '../motion';
import { metrics } from '../tokens';

export interface ToggleRowProps {
  title: string;
  /** Small print under the title. */
  subtitle?: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
}

/** A setting that is on or off. Swift: `Toggle(isOn:) { Text(title); Text(subtitle) }` in a `Form` section, tinted `.accent`. */
export function ToggleRow({ title, subtitle, isOn, onChange }: ToggleRowProps) {
  return (
    <HStack spacing="m" frame={{ maxWidth: 'infinity' }} onTap={() => onChange(!isOn)} accessibilityLabel={`${title}, ${isOn ? 'on' : 'off'}`}>
      <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
        <Text style="body">{title}</Text>
        {subtitle && (
          <Text style="footnote" color="secondary">
            {subtitle}
          </Text>
        )}
      </VStack>
      <Switch isOn={isOn} />
    </HStack>
  );
}

/** The track fills with the accent and the thumb slides across on a spring. */
function Switch({ isOn }: { isOn: boolean }) {
  const travel = metrics.switchWidth - metrics.switchHeight;
  return (
    <ZStack alignment="leading" frame={{ width: 'switchWidth', height: 'switchHeight' }} cornerRadius="full" background="secondaryBackground" clipped>
      <ZStack frame={{ width: 'switchWidth', height: 'switchHeight' }} background="accent" initial={false} animate={{ opacity: isOn ? 1 : 0 }} transition={spring('snappy')} />
      <ZStack padding="xxxs">
        <ZStack
          frame={{ width: 'switchKnob', height: 'switchKnob' }}
          cornerRadius="full"
          background="switchKnob"
          shadow="low"
          initial={false}
          animate={{ x: isOn ? travel : 0 }}
          transition={spring('snappy')}
        />
      </ZStack>
    </ZStack>
  );
}
