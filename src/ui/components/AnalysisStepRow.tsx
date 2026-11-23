import { motion } from 'framer-motion';
import { Divider, HStack, Image, Text, VStack } from '../primitives';
import type { AnalysisStepState } from '../../models/Camera';
import { spring } from '../motion';

export interface AnalysisStepRowProps {
  label: string;
  state: AnalysisStepState;
  showsDivider?: boolean;
}

const SPIN_SECONDS = 1.2;

/** Check / spinner + label, with an inset divider. Figma: "Icon / check" + "Leaf detected". */
export function AnalysisStepRow({ label, state, showsDivider = true }: AnalysisStepRowProps) {
  const isDone = state === 'done';
  return (
    <VStack alignment="leading" spacing="s" frame={{ maxWidth: 'infinity' }}>
      <HStack spacing="m" frame={{ maxWidth: 'infinity' }} opacity={state === 'pending' ? 0.35 : 1}>
        {isDone ? (
          <motion.div key="done" initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={spring('bouncy')} style={{ display: 'flex' }}>
            <Image name="iconCheck" />
          </motion.div>
        ) : (
          // Indeterminate spinner: a linear loop, not a spring. Swift: `ProgressView()` or `.symbolEffect(.rotate)`.
          <motion.div
            key="spin"
            animate={state === 'active' ? { rotate: 360 } : { rotate: 0 }}
            transition={state === 'active' ? { repeat: Infinity, ease: 'linear', duration: SPIN_SECONDS } : { duration: 0 }}
            style={{ display: 'flex' }}
          >
            <Image name="iconSpin" />
          </motion.div>
        )}
        <Text style="subheadline" italic={!isDone}>
          {label}
        </Text>
      </HStack>
      {showsDivider && (
        <HStack padding={{ leading: 'xxxl' }} frame={{ maxWidth: 'infinity' }}>
          <VStack frame={{ maxWidth: 'infinity' }}>
            <Divider />
          </VStack>
        </HStack>
      )}
    </VStack>
  );
}
