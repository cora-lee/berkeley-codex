import { AnimatePresence } from 'framer-motion';
import { RemoteImage, Text, VStack, ZStack } from '../primitives';
import type { GlyphArt } from '../glyphs';
import { spring } from '../motion';
import { PostHeader } from './PostHeader';
import { SensitivePhotoCover } from './SensitivePhotoCover';

export interface GridPostCardProps {
  /** The profile's avatar art; null shows "?". */
  avatar: GlyphArt | null;
  handle: string;
  subtitle: string;
  photoUrl: string;
  /** Who took it, shown in bold under the photo. */
  author: string;
  /** "Nov 24, 2026"; null hides the line. */
  dateLine: string | null;
  /** Creative Commons attribution; always visible. */
  credit: string;
  /** Non-null while a graphic photo is covered. */
  coverMessage: string | null;
  onOpenProfile: () => void;
  onRevealPhoto: () => void;
}

/**
 * A photo from a profile's grid, opened as a post: header, edge-to-edge square photo, who took it and when.
 * These photos come from iNaturalist and Unsplash, so there are no likes or comments to show.
 * Swift: `GridPostCard`, a `VStack` in the posts `LazyVStack`.
 */
export function GridPostCard(props: GridPostCardProps) {
  const isCovered = props.coverMessage !== null;
  return (
    <VStack alignment="leading" spacing="none" frame={{ maxWidth: 'infinity' }}>
      <VStack frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'm', vertical: 's' }}>
        <PostHeader avatar={props.avatar} handle={props.handle} subtitle={props.subtitle} onOpen={props.onOpenProfile} onMore={() => {}} />
      </VStack>
      <ZStack frame={{ maxWidth: 'infinity', height: 'postPhotoHeight' }} background="secondaryBackground" clipped>
        <RemoteImage
          url={props.photoUrl}
          description={isCovered ? `Sensitive photo. ${props.credit}` : props.credit}
          frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
          blur={isCovered ? 'sensitive' : 'none'}
        />
        <AnimatePresence>
          {props.coverMessage !== null && (
            <VStack key="cover" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} exit={{ opacity: 0 }} transition={spring('smooth')}>
              <SensitivePhotoCover message={props.coverMessage} onReveal={props.onRevealPhoto} />
            </VStack>
          )}
        </AnimatePresence>
      </ZStack>
      <VStack alignment="leading" spacing="xxs" frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'm', top: 's', bottom: 'l' }}>
        <Text style="subheadline" weight="semibold" lineLimit={1}>
          {props.author}
        </Text>
        {props.dateLine && (
          <Text style="caption" color="secondary">
            {props.dateLine}
          </Text>
        )}
        <Text style="caption2" color="tertiary" lineLimit={1} frame={{ maxWidth: 'infinity' }}>
          {props.credit}
        </Text>
      </VStack>
    </VStack>
  );
}
