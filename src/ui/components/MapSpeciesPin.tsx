import { Image, Text, VStack, ZStack } from '../primitives';
import type { AssetName } from '../assets';
import type { ColorToken } from '../tokens';
import { metrics } from '../tokens';
import { colorVar } from '../theme';
import { spring } from '../motion';
import { MapCareTag } from './MapCareTag';

export interface MapSpeciesPinProps {
  /** Stitch art inside the ring, drawn at `artScale`. */
  art: AssetName;
  artScale: number;
  /** Ring and tail colour. */
  tint: ColorToken;
  title: string;
  /** Hidden when zoomed out so tags don't pile up; the selected pin always shows its tag. */
  showsTitle: boolean;
  isSelected: boolean;
  /** Shows a "!" badge: someone asked for maintenance on this plant or animal. */
  requestTag?: string | null;
  onTap: () => void;
}

/**
 * A collected plant or animal on the campus map: stitch art in a ring tinted by its glyph, a tail pointing at the spot,
 * and a name tag. Figma: "pin/toyon". Swift: the content of a MapKit `Annotation`.
 */
export function MapSpeciesPin({ art, artScale, tint, title, showsTitle, isSelected, requestTag = null, onTap }: MapSpeciesPinProps) {
  return (
    <VStack
      spacing="xxxs"
      onTap={onTap}
      accessibilityLabel={requestTag ? `${title}, maintenance requested: ${requestTag}` : title}
      initial={false}
      animate={{ scale: isSelected ? 1.12 : 1 }}
      transition={spring('bouncy')}
      style={{ transformOrigin: '50% 100%' }}
    >
      {requestTag && <MapCareTag text={requestTag} />}
      <VStack>
        {/* Waiting on a request, the ring and tail take the care colour. */}
        <ZStack
          frame={{ width: 'mapPin', height: 'mapPin' }}
          background="surface"
          cornerRadius="full"
          stroke={{ color: requestTag ? 'care' : tint, width: 'heavy' }}
        >
          <Image name={art} scale={artScale} />
        </ZStack>
        <PinTail color={requestTag ? 'care' : tint} />
      </VStack>
      {(showsTitle || isSelected) && (
        <VStack padding={{ horizontal: 'xs', vertical: 'xxxs' }} background="surface" cornerRadius="full" stroke={{ color: 'separator' }}>
          <Text style="caption" weight="regular" lineLimit={1}>
            {title}
          </Text>
        </VStack>
      )}
    </VStack>
  );
}

/** Downward triangle under a pin. Swift: a custom `Shape` filled with the tint. */
function PinTail({ color }: { color: Parameters<typeof colorVar>[0] }) {
  return (
    <div
      aria-hidden
      style={{
        width: metrics.mapPinTailWidth,
        height: metrics.mapPinTailHeight,
        backgroundColor: colorVar(color),
        clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
        flexShrink: 0,
      }}
    />
  );
}
