import { Text, ZStack } from '../primitives';
import { spring } from '../motion';

export interface MapMysteryPinProps {
  isSelected: boolean;
  onTap: () => void;
}

/**
 * A plant seen nearby that is not in the user's codex yet. Figma: "mystery" + "sparkle".
 * Swift: the content of a MapKit `Annotation`.
 */
export function MapMysteryPin({ isSelected, onTap }: MapMysteryPinProps) {
  return (
    <ZStack
      alignment="topTrailing"
      frame={{ width: 'mapPinArt', height: 'mapPinArt' }}
      onTap={onTap}
      accessibilityLabel="Undiscovered plant"
      initial={false}
      animate={{ scale: isSelected ? 1.15 : 1 }}
      transition={spring('bouncy')}
    >
      <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} alignment="bottomLeading">
        <ZStack
          frame={{ width: 'mysteryPin', height: 'mysteryPin' }}
          background="background"
          cornerRadius="full"
          stroke={{ color: 'mystery', width: 'emphasis', dashed: true }}
        >
          <Text style="title3" weight="regular" color="mystery">
            ?
          </Text>
        </ZStack>
      </ZStack>
      <Text style="footnote" weight="regular" color="sparkle">
        ✦
      </Text>
    </ZStack>
  );
}
