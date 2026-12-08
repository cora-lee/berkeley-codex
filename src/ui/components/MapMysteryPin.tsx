import { Text, ZStack } from '../primitives';
import { spring } from '../motion';
import { MapRequestBadge } from './MapRequestBadge';

export interface MapMysteryPinProps {
  isSelected: boolean;
  /** e.g. "Undiscovered plant" */
  label: string;
  /** Shows a "!" badge: someone asked for maintenance on this plant or animal. */
  hasOpenRequest?: boolean;
  onTap: () => void;
}

/**
 * A plant seen nearby that is not in the user's codex yet. Figma: "mystery" + "sparkle".
 * Swift: the content of a MapKit `Annotation`.
 */
export function MapMysteryPin({ isSelected, label, hasOpenRequest = false, onTap }: MapMysteryPinProps) {
  return (
    <ZStack
      alignment="topTrailing"
      frame={{ width: 'mapPinArt', height: 'mapPinArt' }}
      onTap={onTap}
      accessibilityLabel={hasOpenRequest ? `${label}, maintenance requested` : label}
      initial={false}
      animate={{ scale: isSelected ? 1.15 : 1 }}
      transition={spring('bouncy')}
    >
      <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} alignment="bottomLeading">
        <ZStack
          frame={{ width: 'mysteryPin', height: 'mysteryPin' }}
          background="surface"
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
      {hasOpenRequest && (
        <ZStack alignment="topLeading" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
          <MapRequestBadge />
        </ZStack>
      )}
    </ZStack>
  );
}
