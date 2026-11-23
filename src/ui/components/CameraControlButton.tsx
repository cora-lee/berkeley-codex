import { Image, Text, VStack, ZStack } from '../primitives';
import type { AssetName } from '../assets';
import { RaisedSurface } from './RaisedSurface';

export interface CameraControlButtonProps {
  icon: AssetName;
  label: string;
  isActive?: boolean;
  onTap: () => void;
}

/** Round raised button with a caption below. Figma: "Library", "Flash". */
export function CameraControlButton({ icon, label, isActive = false, onTap }: CameraControlButtonProps) {
  return (
    <VStack spacing="s">
      <RaisedSurface
        cornerRadius="full"
        background={isActive ? 'accent' : 'background'}
        frame={{ width: 'controlButton', height: 'controlButton' }}
        onTap={onTap}
        accessibilityLabel={label}
      >
        <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
          <Image name={icon} foreground={isActive ? 'onAccent' : 'primary'} />
        </ZStack>
      </RaisedSurface>
      <Text style="caption2" tracking="label">
        {label}
      </Text>
    </VStack>
  );
}
