import { Image, RemoteImage, Text, ZStack } from '../primitives';
import type { PhotoSource } from '../../models/Photo';
import type { PlantGlyph } from '../../models/Species';
import { plantArt } from '../glyphs';
import { spring } from '../motion';

export interface CollectionCardProps {
  /** Read by VoiceOver; the card itself shows only the photo. */
  name: string;
  /** The photo the user took. Null falls back to the dither art. */
  photo: PhotoSource | null;
  glyph: PlantGlyph;
  isCollected: boolean;
  isRare: boolean;
  onTap: () => void;
}

/**
 * A collected plant as a trading card: the user's photo inside a white card border, no text.
 * Undiscovered plants show the card back. Swift: `CollectionCard` view.
 */
export function CollectionCard({ name, photo, glyph, isCollected, isRare, onTap }: CollectionCardProps) {
  if (!isCollected) {
    return (
      <ZStack
        frame={{ maxWidth: 'infinity', height: 'codexCardHeight' }}
        background="secondaryBackground"
        cornerRadius="m"
        stroke={{ color: 'separator', width: 'hairline', dashed: true }}
        onTap={onTap}
        accessibilityLabel="Undiscovered plant"
        whileTap={{ scale: 0.95 }}
        transition={spring('snappy')}
      >
        <Text style="title2" color="tertiary">
          ?
        </Text>
      </ZStack>
    );
  }

  const art = plantArt(glyph, 40);
  return (
    <ZStack
      frame={{ maxWidth: 'infinity', height: 'codexCardHeight' }}
      background="surface"
      cornerRadius="m"
      padding="xxs"
      stroke={{ color: isRare ? 'accent' : 'separator', width: isRare ? 'regular' : 'hairline' }}
      shadow="low"
      onTap={onTap}
      accessibilityLabel={isRare ? `${name}, rare` : name}
      whileTap={{ scale: 0.95 }}
      transition={spring('snappy')}
    >
      <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} cornerRadius="s" background="secondaryBackground" clipped>
        {photo?.kind === 'remote' ? (
          <RemoteImage url={photo.url} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} />
        ) : photo?.kind === 'asset' ? (
          <Image name={photo.name} resizable contentMode="fill" />
        ) : (
          <Image name={art.name} scale={art.scale} />
        )}
      </ZStack>
    </ZStack>
  );
}
