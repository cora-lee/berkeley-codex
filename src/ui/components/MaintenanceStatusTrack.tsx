import { HStack, Text, VStack } from '../primitives';
import type { ColorToken } from '../tokens';

export interface MaintenanceStatusStep {
  id: string;
  label: string;
  isReached: boolean;
  isCurrent: boolean;
}

export interface MaintenanceStatusTrackProps {
  steps: MaintenanceStatusStep[];
  /** Colour of the reached steps: `care` while open, `botanical` once fixed. */
  tint: ColorToken;
}

/**
 * Where a maintenance request is, like a parcel tracker: Sent → In progress → Fixed. Reached steps fill in.
 * Swift: an `HStack` of `Capsule()`s over captions.
 */
export function MaintenanceStatusTrack({ steps, tint }: MaintenanceStatusTrackProps) {
  return (
    <HStack alignment="top" spacing="xxs" frame={{ maxWidth: 'infinity' }}>
      {steps.map((step) => (
        <VStack key={step.id} alignment="leading" spacing="xxs" frame={{ maxWidth: 'infinity' }}>
          <VStack
            frame={{ maxWidth: 'infinity', height: 'maintenanceTrackHeight' }}
            cornerRadius="full"
            background={step.isReached ? tint : 'separator'}
          />
          <Text
            style="caption2"
            weight={step.isCurrent ? 'semibold' : undefined}
            color={step.isCurrent ? tint : step.isReached ? 'secondary' : 'tertiary'}
            lineLimit={1}
          >
            {step.label}
          </Text>
        </VStack>
      ))}
    </HStack>
  );
}
