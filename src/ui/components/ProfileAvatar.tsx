import { Image, RemoteImage, ZStack } from '../primitives';
import type { GlyphArt } from '../glyphs';

export interface ProfileAvatarProps {
  photoUrl: string | null;
  /** Stitch art shown until a photo loads. */
  art: GlyphArt | null;
  /** Coloured ring, like an Instagram story ring. Shown once the plant is collected. */
  hasRing: boolean;
  /** Enlarges the photo. Only tappable once there is a photo. */
  onTap?: () => void;
}

/** Large round profile photo. Swift: `AsyncImage(…).clipShape(Circle()).overlay(Circle().stroke(…))`. */
export function ProfileAvatar({ photoUrl, art, hasRing, onTap }: ProfileAvatarProps) {
  const isTappable = photoUrl !== null && onTap !== undefined;
  return (
    <ZStack
      onTap={isTappable ? onTap : undefined}
      accessibilityLabel={isTappable ? 'Enlarge profile photo' : undefined}
      whileTap={isTappable ? { scale: 0.94 } : undefined}
      frame={{ width: 'avatarProfile', height: 'avatarProfile' }}
      cornerRadius="full"
      padding="xxxs"
      stroke={{ color: hasRing ? 'accent' : 'separator', width: hasRing ? 'emphasis' : 'hairline' }}
    >
      <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} cornerRadius="full" background="secondaryBackground" clipped>
        {photoUrl ? (
          <RemoteImage url={photoUrl} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} />
        ) : art ? (
          <Image name={art.name} scale={art.scale} />
        ) : null}
      </ZStack>
    </ZStack>
  );
}
