import { HStack, Text, VStack } from '../primitives';
import type { CareReportStep } from '../../models/CareReport';
import { Chip } from './Chip';
import { PillButton } from './PillButton';

export interface CareConditionOption {
  id: string;
  label: string;
  isSelected: boolean;
}

export interface CareReportCardProps {
  step: CareReportStep;
  conditions: CareConditionOption[];
  recipient: string;
  /** e.g. "#CR-0001 · DRY SOIL · WILTING" */
  sentSummary: string;
  canSend: boolean;
  onStart: () => void;
  onToggle: (id: string) => void;
  onSend: () => void;
  onCancel: () => void;
}

/** "Does this plant look dry?" Lets a student flag a plant that needs care for the campus grounds team. */
export function CareReportCard({ step, conditions, recipient, sentSummary, canSend, onStart, onToggle, onSend, onCancel }: CareReportCardProps) {
  return (
    <VStack
      alignment="leading"
      spacing="s"
      padding="m"
      frame={{ maxWidth: 'infinity' }}
      background="careBackground"
      cornerRadius="l"
    >
      {step === 'idle' && (
        <>
          <Text style="headline">Does it look dry?</Text>
          <Text style="footnote">If this plant is drying out or damaged, let the campus grounds team know.</Text>
          <PillButton title="REPORT FOR CARE" variant="secondary" fullWidth onTap={onStart} />
        </>
      )}

      {step === 'choosing' && (
        <>
          <Text style="headline">What do you see?</Text>
          {/* Two per row. Swift: a `Grid` with two `GridRow`s, or `FlowLayout`. */}
          <VStack alignment="leading" spacing="xs">
            {[conditions.slice(0, 2), conditions.slice(2)].map((row, index) => (
              <HStack key={index} spacing="xs">
                {row.map((condition) => (
                  <Chip
                    key={condition.id}
                    title={condition.label}
                    variant={condition.isSelected ? 'filled' : 'outline'}
                    onTap={() => onToggle(condition.id)}
                  />
                ))}
              </HStack>
            ))}
          </VStack>
          <Text style="caption2" color="secondary">
            Sends this photo and location to {recipient}.
          </Text>
          {canSend && <PillButton title="SEND TO FACILITIES" fullWidth onTap={onSend} />}
          <Text style="caption" tracking="label" color="secondary" onTap={onCancel}>
            CANCEL
          </Text>
        </>
      )}

      {step === 'sent' && (
        <>
          <Text style="caption2" tracking="label" color="care">
            REPORT SENT
          </Text>
          <Text style="headline">The grounds team has it</Text>
          <Text style="footnote">{recipient} will see the photo, the place and what you noticed.</Text>
          <Text style="caption2" color="secondary">
            {sentSummary}
          </Text>
        </>
      )}
    </VStack>
  );
}
