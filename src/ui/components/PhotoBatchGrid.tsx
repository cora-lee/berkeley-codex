import { HStack, LazyVGrid, RemoteImage, Spacer, Text, VStack } from '../primitives';

export interface PhotoBatchGridProps {
  /** Photos of one plant waiting to be saved, first one is the one identified. */
  photoUrls: string[];
  /** e.g. "3 photos". */
  countLabel: string;
}

/**
 * The photos about to be added for a plant, as small rounded squares.
 * Swift: `VStack { HStack { Text; Spacer; Text } ; LazyVGrid(columns: 4 flexible, spacing: 6) { … } }`.
 */
export function PhotoBatchGrid({ photoUrls, countLabel }: PhotoBatchGridProps) {
  return (
    <VStack alignment="leading" spacing="xs" frame={{ maxWidth: 'infinity' }}>
      <HStack frame={{ maxWidth: 'infinity' }}>
        <Text style="headline">Your photos</Text>
        <Spacer />
        <Text style="subheadline" color="secondary">
          {countLabel}
        </Text>
      </HStack>
      <LazyVGrid columns={4} spacing="xs">
        {photoUrls.map((url, index) => (
          <RemoteImage key={index} url={url} aspectRatio={1} cornerRadius="s" description={`Your photo ${index + 1}`} />
        ))}
      </LazyVGrid>
    </VStack>
  );
}
