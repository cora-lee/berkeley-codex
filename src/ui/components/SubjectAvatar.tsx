import { Image, Text, ZStack } from '../primitives';
import type { GlyphArt } from '../glyphs';

export interface SubjectAvatarProps {
  /** Stitch or dither art for the plant or animal; null for an animal with no art yet, shown as "?". */
  art: GlyphArt | null;
}

/** Small circular outlined avatar on a post: a plant's dither art or an animal's stitch art. Figma: "Box". */
export function SubjectAvatar({ art }: SubjectAvatarProps) {
  return (
    <ZStack frame={{ width: 'avatarSmall', height: 'avatarSmall' }} background="surface" cornerRadius="full" stroke={{ width: 'hairline' }} clipped>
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
