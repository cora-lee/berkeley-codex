import { Image, ZStack } from '../primitives';
import type { PlantGlyph } from '../../models/Species';
import { plantArt } from '../glyphs';

export type PlantAvatarSize = 'small' | 'large';

const sizes = {
  small: { frame: 'avatarSmall', glyphWidth: 16 },
  large: { frame: 'avatarLarge', glyphWidth: 30 },
} as const;

export interface PlantAvatarProps {
  glyph: PlantGlyph;
  size?: PlantAvatarSize;
}

/** Circular outlined avatar showing a dither plant. Figma: "Box" (post) and "Avatar" (profile). */
export function PlantAvatar({ glyph, size = 'small' }: PlantAvatarProps) {
  const config = sizes[size];
  const art = plantArt(glyph, config.glyphWidth);
  return (
    <ZStack
      frame={{ width: config.frame, height: config.frame }}
      background="background"
      cornerRadius="full"
      stroke={{ width: 'hairline' }}
      clipped
    >
      <Image name={art.name} scale={art.scale} />
    </ZStack>
  );
}
