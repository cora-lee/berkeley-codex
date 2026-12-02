import { RemoteImage, Text, VStack, ZStack } from '../primitives';

export interface HighlightCircleProps {
  label: string;
  /** Null when nobody has shared a photo for it yet: an empty dashed circle. */
  photoUrl: string | null;
}

/** Instagram story highlight: a round photo with a label underneath. Used for the plant across the seasons. */
export function HighlightCircle({ label, photoUrl }: HighlightCircleProps) {
  return (
    <VStack spacing="xxs">
      <ZStack
        frame={{ width: 'highlightSize', height: 'highlightSize' }}
        cornerRadius="full"
        padding="xxxs"
        stroke={{ color: 'separator', dashed: photoUrl === null }}
      >
        <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} cornerRadius="full" background="secondaryBackground" clipped>
          {photoUrl && <RemoteImage url={photoUrl} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} description={label} />}
        </ZStack>
      </ZStack>
      <Text style="footnote" color={photoUrl ? 'primary' : 'tertiary'}>
        {label}
      </Text>
    </VStack>
  );
}
