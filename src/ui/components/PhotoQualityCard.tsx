import { HStack, Text, VStack } from '../primitives';
import type { ColorToken } from '../tokens';
import type { PhotoReviewStep, PhotoReviewTone } from '../../models/PhotoReview';
import { PillButton } from './PillButton';

export interface PhotoQualityCardProps {
  step: PhotoReviewStep;
  /** e.g. "1 photo won't be saved". */
  headline: string;
  /** e.g. "Looks like: Blurry. Approve to keep the other 2." */
  detail: string;
  /** The photo on screen while editing, e.g. "Blurry · won't be saved". */
  status: string;
  statusTone: PhotoReviewTone;
  /** e.g. "Keep this photo" / "Don't keep this photo". */
  toggleTitle: string;
  /** e.g. "2 kept · 1 won't be saved". */
  summary: string;
  /** e.g. "Keep 2 photos", "Take new photos". */
  finishTitle: string;
  /** Accepts the quality check's call as is. */
  onApprove: () => void;
  onEdit: () => void;
  onToggle: () => void;
  onFinish: () => void;
  /** Leaves Edit and puts back the quality check's call. */
  onCancel: () => void;
}

const toneColor: Record<PhotoReviewTone, ColorToken> = {
  good: 'accent',
  poor: 'destructive',
};

/**
 * The quality check's verdict on new photos: approve it, or edit which photos are kept. Mirrors `CareReportCard`.
 * Swift: `VStack(alignment: .leading) { … }` switching on `step`, in a rounded `.background`.
 */
export function PhotoQualityCard({
  step,
  headline,
  detail,
  status,
  statusTone,
  toggleTitle,
  summary,
  finishTitle,
  onApprove,
  onEdit,
  onToggle,
  onFinish,
  onCancel,
}: PhotoQualityCardProps) {
  return (
    <VStack
      alignment="leading"
      spacing="s"
      padding="m"
      frame={{ maxWidth: 'infinity' }}
      background="secondaryBackground"
      cornerRadius="l"
    >
      {step === 'suggested' && (
        <>
          <Text style="caption2" tracking="label" color="secondary">
            Quality check
          </Text>
          <Text style="headline">{headline}</Text>
          <Text style="footnote">{detail}</Text>
          {/* NATIVE: haptic — UIImpactFeedbackGenerator(style: .light) on approve */}
          <PillButton title="Approve" fullWidth onTap={onApprove} />
          <HStack spacing="xl">
            <Text style="caption" tracking="label" color="secondary" onTap={onEdit}>
              Edit
            </Text>
          </HStack>
        </>
      )}

      {step === 'editing' && (
        <>
          <Text style="headline">Which photos to keep?</Text>
          <Text style="subheadline" weight="semibold" color={toneColor[statusTone]}>
            {status}
          </Text>
          <PillButton title={toggleTitle} variant="secondary" fullWidth onTap={onToggle} />
          <Text style="caption2" color="secondary">
            {summary}
          </Text>
          <PillButton title={finishTitle} fullWidth onTap={onFinish} />
          <Text style="caption" tracking="label" color="secondary" onTap={onCancel}>
            Cancel
          </Text>
        </>
      )}
    </VStack>
  );
}
