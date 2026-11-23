import { Image, Text, VStack, ZStack } from '../primitives';
import type { CollectionStatus } from '../../models/CodexEntry';
import type { PlantGlyph } from '../../models/Species';
import { stitchPlant } from '../glyphs';
import { spring } from '../motion';

export interface CodexEntryTileProps {
  numberLabel: string;
  status: CollectionStatus;
  glyph: PlantGlyph;
  onTap: () => void;
}

/** Figma: "Entry #001". Collected shows the stitched plant; undiscovered is a dashed "?" tile. */
export function CodexEntryTile({ numberLabel, status, glyph, onTap }: CodexEntryTileProps) {
  const isCollected = status === 'collected';
  return (
    <ZStack
      frame={{ maxWidth: 'infinity', height: 'codexTileHeight' }}
      background="background"
      cornerRadius="s"
      stroke={{ width: 'hairline', dashed: !isCollected }}
      clipped
      onTap={onTap}
      accessibilityLabel={isCollected ? `Entry ${numberLabel}` : `Entry ${numberLabel}, undiscovered`}
      whileTap={{ scale: 0.92 }}
      transition={spring('snappy')}
    >
      <Image name={isCollected ? 'stitchGround' : 'unknownTexture'} resizable contentMode="fill" />
      {isCollected ? (
        <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ bottom: 'xs' }}>
          <VStack frame={{ maxHeight: 'infinity' }} />
          <Image name={stitchPlant[glyph]} />
        </VStack>
      ) : (
        <Text style="title2">?</Text>
      )}
      <VStack alignment="leading" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ top: 'xxs', leading: 'xxs' }}>
        <Text style="caption2" weight="extraLight">
          {numberLabel}
        </Text>
      </VStack>
    </ZStack>
  );
}
