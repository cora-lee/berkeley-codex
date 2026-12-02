import { Image, RemoteImage, ZStack } from '../primitives';
import type { PlantGlyph } from '../../models/Species';
import { plantArt } from '../glyphs';

export interface ProfileAvatarProps {
  photoUrl: string | null;
  glyph: PlantGlyph;
  /** Coloured ring, like an Instagram story ring. Shown once the plant is collected. */
  hasRing: boolean;
}

/** Large round profile photo. Swift: `AsyncImage(…).clipShape(Circle()).overlay(Circle().stroke(…))`. */
export function ProfileAvatar({ photoUrl, glyph, hasRing }: ProfileAvatarProps) {
  const art = plantArt(glyph, 40);
  return (
    <ZStack
      frame={{ width: 'avatarProfile', height: 'avatarProfile' }}
      cornerRadius="full"
      padding="xxxs"
      stroke={{ color: hasRing ? 'accent' : 'separator', width: hasRing ? 'emphasis' : 'hairline' }}
    >
      <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} cornerRadius="full" background="secondaryBackground" clipped>
        {photoUrl ? (
          <RemoteImage url={photoUrl} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} />
        ) : (
          <Image name={art.name} scale={art.scale} />
        )}
      </ZStack>
    </ZStack>
  );
}
