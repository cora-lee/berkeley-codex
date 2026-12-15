import { HStack, Text, VStack } from '../primitives';
import type { CareReportStep } from '../../models/CareReport';
import { Chip } from './Chip';
import { PillButton } from './PillButton';
import { RequestNoteField } from './RequestNoteField';

export interface CareConditionOption {
  id: string;
  label: string;
  isSelected: boolean;
}

export interface CareReportCardProps {
  step: CareReportStep;
  conditions: CareConditionOption[];
  /** What the student typed, in place of or as well as the conditions. */
  note: string;
  noteMaxLength: number;
  recipient: string;
  /** What the app spotted in the photos, e.g. "Dry soil"; shown in the `suggested` step. */
  detectedSummary: string;
  /** e.g. "#CR-0001 · DRY SOIL · WILTING" */
  sentSummary: string;
  canSend: boolean;
  onStart: () => void;
  onToggle: (id: string) => void;
  onNoteChange: (text: string) => void;
  onSend: () => void;
  onCancel: () => void;
  /** Sends the suggested report as is. */
  onApprove: () => void;
  onDismiss: () => void;
}

/** "Does this plant look dry?" Lets a student flag a plant that needs care for the campus grounds team. */
export function CareReportCard({
  step,
  conditions,
  note,
  noteMaxLength,
  recipient,
  detectedSummary,
  sentSummary,
  canSend,
  onStart,
  onToggle,
  onNoteChange,
  onSend,
  onCancel,
  onApprove,
  onDismiss,
}: CareReportCardProps) {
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
          <PillButton title="Report for care" variant="secondary" fullWidth onTap={onStart} />
        </>
      )}

      {step === 'suggested' && (
        <>
          <Text style="caption2" tracking="label" color="care">
            Spotted in your photos
          </Text>
          <Text style="headline">This plant may need care</Text>
          <Text style="footnote">
            Looks like: {detectedSummary}. Approve to send your photo and location to {recipient}.
          </Text>
          {/* NATIVE: haptic — UINotificationFeedbackGenerator().notificationOccurred(.success) when the report is approved */}
          <PillButton title="Approve" fullWidth onTap={onApprove} />
          <HStack spacing="xl">
            <Text style="caption" tracking="label" color="secondary" onTap={onStart}>
              Edit
            </Text>
            <Text style="caption" tracking="label" color="secondary" onTap={onDismiss}>
              Not now
            </Text>
          </HStack>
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
          <RequestNoteField placeholder="Or describe it in your own words" text={note} maxLength={noteMaxLength} onChange={onNoteChange} />
          <Text style="caption2" color="secondary">
            Sends this photo and location to {recipient}.
          </Text>
          {canSend && <PillButton title="Send to Facilities" fullWidth onTap={onSend} />}
          <Text style="caption" tracking="label" color="secondary" onTap={onCancel}>
            Cancel
          </Text>
        </>
      )}

      {step === 'sent' && (
        <>
          <Text style="caption2" tracking="label" color="care">
            Report sent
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
