import { Image, Text, VStack, ZStack } from '../primitives';
import type { PlantGlyph } from '../../models/Species';
import { glyphTint, stitchPlant } from '../glyphs';
import { metrics } from '../tokens';
import { colorVar } from '../theme';
import { spring } from '../motion';

export interface MapSpeciesPinProps {
  glyph: PlantGlyph;
  title: string;
  /** Hidden when zoomed out so tags don't pile up; the selected pin always shows its tag. */
  showsTitle: boolean;
  isSelected: boolean;
  onTap: () => void;
}

/**
 * A collected plant on the campus map: stitch art in a ring tinted by its glyph, a tail pointing at the spot,
 * and a name tag. Figma: "pin/toyon". Swift: the content of a MapKit `Annotation`.
 */
export function MapSpeciesPin({ glyph, title, showsTitle, isSelected, onTap }: MapSpeciesPinProps) {
  const tint = glyphTint[glyph];
  return (
    <VStack
      spacing="xxxs"
      onTap={onTap}
      accessibilityLabel={title}
      initial={false}
      animate={{ scale: isSelected ? 1.12 : 1 }}
      transition={spring('bouncy')}
      style={{ transformOrigin: '50% 100%' }}
    >
      <VStack>
        <ZStack
          frame={{ width: 'mapPin', height: 'mapPin' }}
          background="background"
          cornerRadius="full"
          stroke={{ color: tint, width: 'heavy' }}
        >
          <Image name={stitchPlant[glyph]} />
        </ZStack>
        <PinTail color={tint} />
      </VStack>
      {(showsTitle || isSelected) && (
        <VStack padding={{ horizontal: 'xs', vertical: 'xxxs' }} background="background" cornerRadius="full" stroke={{ color: 'separator' }}>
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
