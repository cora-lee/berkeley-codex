import { Text, VStack, ZStack } from '../primitives';
import { spring } from '../motion';
import { MapCareTag } from './MapCareTag';

export interface MapMysteryPinProps {
  isSelected: boolean;
  /** e.g. "Undiscovered plant" */
  label: string;
  /** Someone asked for maintenance on this plant or animal: its problem, shown in a tag above, e.g. "damaged". */
  requestTag?: string | null;
  onTap: () => void;
}

/**
 * A plant seen nearby that is not in the user's codex yet. Figma: "mystery" + "sparkle".
 * Swift: the content of a MapKit `Annotation`.
 */
export function MapMysteryPin({ isSelected, label, requestTag = null, onTap }: MapMysteryPinProps) {
  const ring = requestTag ? 'care' : 'mystery';
  return (
    <VStack
      spacing="xxxs"
      onTap={onTap}
      accessibilityLabel={requestTag ? `${label}, maintenance requested: ${requestTag}` : label}
      initial={false}
      animate={{ scale: isSelected ? 1.15 : 1 }}
      transition={spring('bouncy')}
    >
      {requestTag && <MapCareTag text={requestTag} />}
      <ZStack alignment="topTrailing" frame={{ width: 'mapPinArt', height: 'mapPinArt' }}>
        <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} alignment="bottomLeading">
          {/* Waiting on a request, the ring takes the care colour. */}
          <ZStack
            frame={{ width: 'mysteryPin', height: 'mysteryPin' }}
            background="surface"
            cornerRadius="full"
            stroke={{ color: ring, width: 'emphasis', dashed: true }}
          >
            <Text style="title3" weight="regular" color={ring}>
              ?
            </Text>
          </ZStack>
        </ZStack>
        <Text style="footnote" weight="regular" color="sparkle">
          ✦
        </Text>
      </ZStack>
    </VStack>
  );
}
