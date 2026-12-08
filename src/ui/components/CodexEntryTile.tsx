import { Image, Text, VStack, ZStack } from '../primitives';
import type { CollectionStatus } from '../../models/CodexEntry';
import type { AssetName } from '../assets';
import { spring } from '../motion';
import { metrics } from '../tokens';

export interface CodexEntryTileProps {
  numberLabel: string;
  status: CollectionStatus;
  /** Stitch art for a collected entry. */
  art: AssetName;
  /** Seconds to wait before the tile fades in, for a staggered reveal. */
  appearDelay?: number;
  /** EXPLORATION: in season right now, so worth going out to find. Shows a dot in the corner. */
  isInSeason?: boolean;
  onTap: () => void;
}

/** Figma: "Entry #001". Collected shows the stitched plant or animal; undiscovered is a dashed "?" tile. */
export function CodexEntryTile({ numberLabel, status, art, appearDelay = 0, isInSeason = false, onTap }: CodexEntryTileProps) {
  const isCollected = status === 'collected';
  return (
    <ZStack
      frame={{ maxWidth: 'infinity', height: 'codexTileHeight' }}
      background="surface"
      cornerRadius="s"
      stroke={{ width: 'hairline', dashed: !isCollected }}
      clipped
      onTap={onTap}
      accessibilityLabel={`Entry ${numberLabel}${isCollected ? '' : ', undiscovered'}${isInSeason ? ', in season now' : ''}`}
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { ...spring('reveal'), delay: appearDelay } }}
      whileTap={{ scale: 0.92, transition: spring('snappy') }}
    >
      <Image name={isCollected ? 'stitchGround' : 'unknownTexture'} resizable contentMode="fill" />
      {isCollected ? (
        <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ bottom: 'xs' }}>
          <VStack frame={{ maxHeight: 'infinity' }} />
          <Image name={art} scale={metrics.codexTileArtScale} />
        </VStack>
      ) : (
        <Text style="title">?</Text>
      )}
      <VStack alignment="leading" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ top: 'xxs', leading: 'xxs' }}>
        <Text style="caption2" weight="extraLight">
          {numberLabel}
        </Text>
      </VStack>
      {isInSeason && (
        <VStack alignment="trailing" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ top: 'xs', trailing: 'xs' }}>
          <ZStack frame={{ width: 'seasonDot', height: 'seasonDot' }} cornerRadius="full" background="seasonBloom" />
          <VStack frame={{ maxHeight: 'infinity' }} />
        </VStack>
      )}
    </ZStack>
  );
}
