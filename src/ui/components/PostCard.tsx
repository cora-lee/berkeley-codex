import { HStack, Text, VStack } from '../primitives';
import type { PhotoSource } from '../../models/Photo';
import type { PlantGlyph } from '../../models/Species';
import { PostHeader } from './PostHeader';
import { PostPhoto } from './PostPhoto';
import { PostActionBar } from './PostActionBar';

export interface PostCardProps {
  glyph: PlantGlyph;
  handle: string;
  location: string;
  photo: PhotoSource;
  likesLine: string;
  author: string;
  caption: string;
  postedAgo: string;
  isLiked: boolean;
  isBookmarked: boolean;
  onOpen: () => void;
  onLike: () => void;
  onDoubleTapLike: () => void;
  onBookmark: () => void;
}

/** An Instagram-style post: header, edge-to-edge square photo, actions, likes, caption. */
export function PostCard(props: PostCardProps) {
  const noop = () => {};
  return (
    <VStack alignment="leading" spacing="none" frame={{ maxWidth: 'infinity' }}>
      <VStack frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'm', vertical: 's' }}>
        <PostHeader glyph={props.glyph} handle={props.handle} subtitle={props.location} onOpen={props.onOpen} onMore={noop} />
      </VStack>
      <PostPhoto photo={props.photo} onOpen={props.onOpen} onDoubleTap={props.onDoubleTapLike} />
      <VStack alignment="leading" spacing="xxs" frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'm', top: 's', bottom: 'l' }}>
        <PostActionBar
          isLiked={props.isLiked}
          isBookmarked={props.isBookmarked}
          onLike={props.onLike}
          onComment={noop}
          onShare={noop}
          onBookmark={props.onBookmark}
        />
        <Text style="subheadline" weight="semibold">
          {props.likesLine}
        </Text>
        <HStack spacing="xxs" alignment="firstTextBaseline">
          <Text style="subheadline">
            <b>{props.author}</b> {props.caption}
          </Text>
        </HStack>
        <Text style="caption" color="secondary">
          {props.postedAgo}
        </Text>
      </VStack>
    </VStack>
  );
}
