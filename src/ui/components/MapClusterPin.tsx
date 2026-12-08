import { HStack, Text, VStack, ZStack } from '../primitives';
import type { ColorToken } from '../tokens';
import { spring } from '../motion';

export interface MapClusterPinProps {
  count: number;
  /** A dot per colour found inside, so the bubble hints at what it holds. */
  tints: ColorToken[];
  /** e.g. "5 sightings. Zoom in to see them." */
  label: string;
  onTap: () => void;
}

/**
 * Several nearby pins drawn as one numbered bubble while zoomed out. Tapping it zooms in until they come apart.
 * Swift: the view for an `MKClusterAnnotation` (MapKit groups annotations that share a `clusteringIdentifier`).
 */
export function MapClusterPin({ count, tints, label, onTap }: MapClusterPinProps) {
  return (
    <ZStack
      frame={{ width: 'mapCluster', height: 'mapCluster' }}
      background="surface"
      cornerRadius="full"
      stroke={{ color: 'primary', width: 'heavy' }}
      onTap={onTap}
      accessibilityLabel={label}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={spring('bouncy')}
    >
      <VStack spacing="xxxs">
        <Text style="title3" weight="bold">
          {count}
        </Text>
        <HStack spacing="xxxs">
          {tints.map((tint) => (
            <VStack key={tint} frame={{ width: 'mapClusterDot', height: 'mapClusterDot' }} background={tint} cornerRadius="full" />
          ))}
        </HStack>
      </VStack>
    </ZStack>
  );
}
