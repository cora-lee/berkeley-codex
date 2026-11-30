import { HStack, Image, RemoteImage, Spacer, Text, VStack, ZStack } from '../primitives';
import type { PhotoSource } from '../../models/Photo';
import type { PlantGlyph } from '../../models/Species';
import { plantArt } from '../glyphs';
import { Chip } from './Chip';
import { PhotoCredit } from './PostPhoto';

export interface PlantHeroPhotoProps {
  /** Null when nobody has photographed it yet: the dither art stands in. */
  photo: PhotoSource | null;
  glyph: PlantGlyph;
  codexTag: string;
  /** e.g. "COLLECTED ✦" */
  badge?: string;
  /** e.g. "FALL · NOV 24" */
  caption?: string;
}

/** Large photo at the top of a plant entry, with its codex tag and photo credit. */
export function PlantHeroPhoto({ photo, glyph, codexTag, badge, caption }: PlantHeroPhotoProps) {
  const art = plantArt(glyph, 90);
  return (
    <ZStack
      frame={{ maxWidth: 'infinity', height: 'detailHeroHeight' }}
      background="surface"
      cornerRadius="xl"
      stroke={{ color: 'accent', width: 'regular' }}
      clipped
    >
      {photo?.kind === 'remote' ? (
        <RemoteImage url={photo.url} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} description={caption} />
      ) : photo?.kind === 'asset' ? (
        <Image name={photo.name} resizable contentMode="fill" />
      ) : (
        <Image name={art.name} scale={art.scale} />
      )}
      <VStack alignment="leading" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding="m" allowsHitTesting={false}>
        <HStack spacing="xs">
          <Chip title={codexTag} variant="filled" />
          {badge && <Chip title={badge} />}
        </HStack>
        <Spacer />
        <HStack frame={{ maxWidth: 'infinity' }} alignment="bottom" spacing="s">
          {caption && photo && (
            <VStack padding={{ horizontal: 'xs', vertical: 'xxxs' }} cornerRadius="xs" background="scrim" fixedSize>
              <Text style="caption2" tracking="label" color="overlayText" lineLimit={1}>
                {caption}
              </Text>
            </VStack>
          )}
          <Spacer />
          {photo?.kind === 'remote' && <PhotoCredit text={photo.credit} />}
        </HStack>
      </VStack>
    </ZStack>
  );
}
