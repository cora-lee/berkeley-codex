import { HStack, Image, Text } from '../primitives';

export interface PhotoTagButtonProps {
  count: number;
  isOn: boolean;
  onTap: () => void;
}

/**
 * Round button in a photo's corner that shows or hides its plant tags, with how many there are.
 * Swift: `PhotoTagButton`, a `Button` with `.background(.ultraThinMaterial, in: Capsule())`.
 */
export function PhotoTagButton({ count, isOn, onTap }: PhotoTagButtonProps) {
  return (
    <HStack
      spacing="xxs"
      frame={{ minHeight: 'photoTagButton' }}
      padding={{ horizontal: 's' }}
      background={isOn ? 'overlayText' : 'scrim'}
      cornerRadius="full"
      fixedSize
      onTap={onTap}
      accessibilityLabel={isOn ? 'Hide plant tags' : `Show ${count} plant tags`}
    >
      <Image name="iconTag" foreground={isOn ? 'overlayInk' : 'overlayText'} />
      <Text style="caption" weight="semibold" color={isOn ? 'overlayInk' : 'overlayText'}>
        {count}
      </Text>
    </HStack>
  );
}
