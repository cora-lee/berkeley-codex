import { HStack, Spacer, Text, VStack } from '../primitives';
import type { SiteProblem } from '../../models/SiteReport';
import { Chip } from './Chip';
import { PillButton } from './PillButton';
import { RaisedSurface } from './RaisedSurface';
import { ReportPhotoStrip } from './ReportPhotoStrip';

export interface SiteProblemOption {
  id: SiteProblem;
  label: string;
  isSelected: boolean;
}

export interface SiteReportCardProps {
  /** `placing`: the student is moving the map under a fixed pin; the card shrinks to keep the map clear. */
  step: 'choosing' | 'placing' | 'sent';
  /** e.g. "Near Doe Library" */
  placeTitle: string;
  /** e.g. "GPS · ±8 M", "Pinned on the map", or the demo-spot note when GPS is off. */
  locationNote: string;
  /** The spot was pinned by hand, so "Use my location" is offered. */
  isSpotPinned: boolean;
  /** False for a request about a plant or animal, whose pin is the spot. */
  canChangeSpot?: boolean;
  problems: SiteProblemOption[];
  recipient: string;
  canSend: boolean;
  photoUrls: string[];
  canAddPhoto: boolean;
  /** e.g. "#SR-0001 · Litter · Near Doe Library" */
  sentSummary: string;
  onToggle: (id: SiteProblem) => void;
  onChangeSpot: () => void;
  onConfirmSpot: () => void;
  onCancelSpot: () => void;
  onUseMyLocation: () => void;
  onAddPhoto: () => void;
  onRemovePhoto: (index: number) => void;
  onSend: () => void;
  onCancel: () => void;
  onDone: () => void;
}

/**
 * Floating card over the map for reporting a problem where the student is standing, or at a spot they pin.
 * NATIVE: a `.sheet` with `.presentationDetents([.medium])` over the map — see NATIVE_TODO.md.
 */
export function SiteReportCard({
  step,
  placeTitle,
  locationNote,
  isSpotPinned,
  canChangeSpot = true,
  problems,
  recipient,
  canSend,
  photoUrls,
  canAddPhoto,
  sentSummary,
  onToggle,
  onChangeSpot,
  onConfirmSpot,
  onCancelSpot,
  onUseMyLocation,
  onAddPhoto,
  onRemovePhoto,
  onSend,
  onCancel,
  onDone,
}: SiteReportCardProps) {
  return (
    <RaisedSurface cornerRadius="l" elevation="raised" frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="s" padding="m" frame={{ maxWidth: 'infinity' }}>
        {step === 'choosing' && (
          <>
            <Text style="caption2" tracking="label" color="care">
              Request maintenance
            </Text>
            <HStack alignment="top" spacing="s" frame={{ maxWidth: 'infinity' }}>
              <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
                <Text style="headline" lineLimit={1}>
                  {placeTitle}
                </Text>
                <Text style="footnote" color="secondary" lineLimit={1}>
                  {locationNote}
                </Text>
              </VStack>
              {canChangeSpot && (
                <Text style="subheadline" weight="semibold" color="accent" onTap={onChangeSpot} accessibilityLabel="Change the spot">
                  Change
                </Text>
              )}
            </HStack>
            {isSpotPinned && (
              <Text style="caption" color="accent" onTap={onUseMyLocation}>
                Use my location instead
              </Text>
            )}
            {/* Two per row. Swift: a `Grid` of `GridRow`s, or a `FlowLayout`. */}
            <VStack alignment="leading" spacing="xs">
              {Array.from({ length: Math.ceil(problems.length / 2) }, (_, row) => problems.slice(row * 2, row * 2 + 2)).map((row, index) => (
                <HStack key={index} spacing="xs">
                  {row.map((problem) => (
                    <Chip
                      key={problem.id}
                      title={problem.label}
                      variant={problem.isSelected ? 'filled' : 'outline'}
                      onTap={() => onToggle(problem.id)}
                    />
                  ))}
                </HStack>
              ))}
            </VStack>
            <ReportPhotoStrip photoUrls={photoUrls} photoLabel="Report photo" canAdd={canAddPhoto} onAdd={onAddPhoto} onRemove={onRemovePhoto} />
            {/* NATIVE: a note field with keyboard avoidance — see NATIVE_TODO.md */}
            <Text style="caption2" color="secondary">
              Sends this spot to {recipient}.
            </Text>
            {canSend && <PillButton title="Send report" fullWidth onTap={onSend} />}
            <Text style="caption" tracking="label" color="secondary" onTap={onCancel}>
              Cancel
            </Text>
          </>
        )}

        {step === 'placing' && (
          <>
            <Text style="caption2" tracking="label" color="care">
              Choose the spot
            </Text>
            <VStack alignment="leading" spacing="xxxs">
              <Text style="headline" lineLimit={1}>
                {placeTitle}
              </Text>
              <Text style="footnote" color="secondary" lineLimit={1}>
                {locationNote}
              </Text>
            </VStack>
            <PillButton title="Use this spot" fullWidth onTap={onConfirmSpot} />
            <HStack frame={{ maxWidth: 'infinity' }}>
              <Text style="caption" color="accent" onTap={onUseMyLocation}>
                Use my location
              </Text>
              <Spacer />
              <Text style="caption" tracking="label" color="secondary" onTap={onCancelSpot}>
                Cancel
              </Text>
            </HStack>
          </>
        )}

        {step === 'sent' && (
          <>
            {/* NATIVE: haptic — UINotificationFeedbackGenerator().notificationOccurred(.success) on send */}
            <Text style="caption2" tracking="label" color="care">
              Report sent
            </Text>
            <Text style="headline">Thanks, the grounds team has it</Text>
            <Text style="footnote">{recipient} will see the spot and what you noticed.</Text>
            <Text style="caption2" color="secondary">
              {sentSummary}
            </Text>
            <PillButton title="Done" variant="secondary" fullWidth onTap={onDone} />
          </>
        )}
      </VStack>
    </RaisedSurface>
  );
}
