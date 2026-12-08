import { Image, ZStack } from '../primitives';

export interface PhotoPlantsButtonProps {
  isOn: boolean;
  onTap: () => void;
}

/**
 * Small round sprout button in a photo's bottom-trailing corner. Shows or hides every plant tagged
 * in the photo, each with its name. Swift: `PhotoPlantsButton`, a `Button { Image(systemName: "leaf") }`
 * with `.background(.ultraThinMaterial, in: Circle())`, used in `.overlay(alignment: .bottomTrailing)`.
 */
export function PhotoPlantsButton({ isOn, onTap }: PhotoPlantsButtonProps) {
  return (
    <ZStack
      frame={{ width: 'photoTagButton', height: 'photoTagButton' }}
      background={isOn ? 'overlayText' : 'scrim'}
      cornerRadius="full"
      onTap={onTap}
      accessibilityLabel={isOn ? 'Hide plant tags' : 'Show plant tags'}
    >
      <Image name="iconSprout" foreground={isOn ? 'overlayInk' : 'overlayText'} />
    </ZStack>
  );
}
