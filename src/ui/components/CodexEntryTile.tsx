import { Image, Text, VStack, ZStack } from '../primitives';
import type { CollectionStatus } from '../../models/CodexEntry';
import type { AssetName } from '../assets';
import { spring } from '../motion';

export interface CodexEntryTileProps {
  numberLabel: string;
  status: CollectionStatus;
  /** Stitch art for a collected entry. */
  art: AssetName;
  /** Seconds to wait before the tile fades in, for a staggered reveal. */
  appearDelay?: number;
  onTap: () => void;
}

/** Figma: "Entry #001". Collected shows the stitched plant or animal; undiscovered is a dashed "?" tile. */
export function CodexEntryTile({ numberLabel, status, art, appearDelay = 0, onTap }: CodexEntryTileProps) {
  const isCollected = status === 'collected';
  return (
    <ZStack
      frame={{ maxWidth: 'infinity', height: 'codexTileHeight' }}
      background="surface"
      cornerRadius="s"
      stroke={{ width: 'hairline', dashed: !isCollected }}
      clipped
      onTap={onTap}
      accessibilityLabel={isCollected ? `Entry ${numberLabel}` : `Entry ${numberLabel}, undiscovered`}
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { ...spring('reveal'), delay: appearDelay } }}
      whileTap={{ scale: 0.92, transition: spring('snappy') }}
    >
      <Image name={isCollected ? 'stitchGround' : 'unknownTexture'} resizable contentMode="fill" />
      {isCollected ? (
        <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ bottom: 'xs' }}>
          <VStack frame={{ maxHeight: 'infinity' }} />
          <Image name={art} />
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
