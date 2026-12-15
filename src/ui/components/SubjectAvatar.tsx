import { Image, Text, ZStack } from '../primitives';
import type { GlyphArt } from '../glyphs';

export interface SubjectAvatarProps {
  /** Stitch or dither art for the plant or animal; null for an animal with no art yet, shown as "?". */
  art: GlyphArt | null;
}

/** Small drawn box on a post holding a plant's or animal's stitch art. Figma: "Box". */
export function SubjectAvatar({ art }: SubjectAvatarProps) {
  return (
    <ZStack frame={{ width: 'avatarSmall', height: 'avatarSmall' }} background="surface" cornerRadius="s" stroke={{ width: 'regular' }}>
      {art ? (
        <Image name={art.name} scale={art.scale} />
      ) : (
        <Text style="footnote" weight="bold">
          ?
        </Text>
      )}
    </ZStack>
  );
}
