import { Spacer, Text, VStack } from '../primitives';

export interface SensitivePhotoCoverProps {
  /** Why the photo is covered, e.g. "This photo shows an animal feeding on its prey." */
  message: string;
  onReveal: () => void;
}

/**
 * Sits over a blurred graphic photo until the viewer chooses to see it.
 * Swift: `SensitivePhotoCover`, used as `.overlay { }` on a photo with `.blur(radius:)`.
 */
export function SensitivePhotoCover({ message, onReveal }: SensitivePhotoCoverProps) {
  return (
    <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="scrim" padding="xxxl" spacing="xs">
      <Spacer />
      <Text style="headline" color="overlayText" multilineTextAlignment="center">
        Sensitive photo
      </Text>
      <Text style="subheadline" color="overlayText" multilineTextAlignment="center">
        {message}
      </Text>
      <VStack padding={{ top: 's' }}>
        <VStack
          padding={{ horizontal: 'l', vertical: 's' }}
          background="overlayText"
          cornerRadius="full"
          onTap={onReveal}
          accessibilityLabel="Show photo"
        >
          <Text style="subheadline" weight="semibold" color="overlayInk" lineLimit={1}>
            Show photo
          </Text>
        </VStack>
      </VStack>
      <Spacer />
    </VStack>
  );
}
