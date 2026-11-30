import { Text, VStack } from '../primitives';
import type { PhotoSource } from '../../models/Photo';
import type { PlantGlyph } from '../../models/Species';
import { RaisedSurface } from './RaisedSurface';
import { PostHeader } from './PostHeader';
import { PostPhoto } from './PostPhoto';
import { PostActionBar } from './PostActionBar';

export interface PostCardProps {
  glyph: PlantGlyph;
  handle: string;
  subtitle: string;
  photo: PhotoSource;
  codexTag: string;
  statsLine: string;
  captionLine: string;
  isLiked: boolean;
  isBookmarked: boolean;
  onOpen: () => void;
  onLike: () => void;
  onDoubleTapLike: () => void;
  onBookmark: () => void;
}

/** Figma: "Post / @coast_live_oak". */
export function PostCard(props: PostCardProps) {
  const noop = () => {};
  return (
    <RaisedSurface cornerRadius="xl" padding="m" frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="m" frame={{ maxWidth: 'infinity' }}>
        <PostHeader glyph={props.glyph} handle={props.handle} subtitle={props.subtitle} onMore={noop} />
        <PostPhoto photo={props.photo} codexTag={props.codexTag} onOpen={props.onOpen} onDoubleTap={props.onDoubleTapLike} />
        <PostActionBar
          isLiked={props.isLiked}
          isBookmarked={props.isBookmarked}
          onLike={props.onLike}
          onComment={noop}
          onShare={noop}
          onBookmark={props.onBookmark}
        />
        <VStack alignment="leading" spacing="xxs" padding={{ bottom: 's' }}>
          <Text style="caption">{props.statsLine}</Text>
          <Text style="footnote">{props.captionLine}</Text>
        </VStack>
      </VStack>
    </RaisedSurface>
  );
}
