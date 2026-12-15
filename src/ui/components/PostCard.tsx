import { HStack, Text, VStack } from '../primitives';
import type { PhotoSource, PhotoTag, PhotoTagStyle } from '../../models/Photo';
import type { GlyphArt } from '../glyphs';
import type { ColorToken } from '../tokens';
import { PostHeader } from './PostHeader';
import { PostPhoto } from './PostPhoto';
import { PostActionBar } from './PostActionBar';
import type { PhotoTagItem } from './PhotoTagLayer';

export interface PostCardProps {
  /** Avatar art for the plant or animal; null shows "?". */
  avatar: GlyphArt | null;
  /** The plant's glyph tint, or the animal tint. */
  tint: ColorToken;
  handle: string;
  location: string;
  photo: PhotoSource;
  /** The plant's or animal's common name, shown on the photo. */
  subjectName: string;
  tags: PhotoTagItem[];
  tagStyle: PhotoTagStyle;
  likesLine: string;
  /** Handle of the person who took the photo, shown as "@handle" under the post. */
  author: string;
  /** Text after the author's handle. Null when they wrote nothing: the handle shows on its own. */
  caption: string | null;
  /** Field-guide lines in secondary text, e.g. "Red berries · just starting". */
  fieldLines: string[];
  postedAgo: string;
  isLiked: boolean;
  isBookmarked: boolean;
  onOpen: () => void;
  onOpenTag: (tag: PhotoTag) => void;
  onLike: () => void;
  onDoubleTapLike: () => void;
  onBookmark: () => void;
  /** Non-null while a graphic photo is covered. See `PostPhoto`. */
  coverMessage: string | null;
  onRevealPhoto: () => void;
}

/**
 * Figma "Post": a drawn card holding the header, the photo inset with rounded corners (true colour, never tinted),
 * then actions, likes, caption and field lines. Swift: a `VStack` with `.overlay(DrawnRoundedRectangle().stroke())`.
 */
export function PostCard(props: PostCardProps) {
  const noop = () => {};
  return (
    <VStack frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'xl', bottom: 'm' }}>
      <VStack
        alignment="leading"
        spacing="m"
        frame={{ maxWidth: 'infinity' }}
        padding="m"
        cornerRadius="xxl"
        stroke={{ color: 'separator', width: 'regular' }}
      >
        <PostHeader avatar={props.avatar} handle={props.handle} subtitle={props.location} onOpen={props.onOpen} onMore={noop} />
        <PostPhoto
          photo={props.photo}
          subjectName={props.subjectName}
          subjectTint={props.tint}
          tags={props.tags}
          tagStyle={props.tagStyle}
          onOpen={props.onOpen}
          onOpenTag={props.onOpenTag}
          onDoubleTap={props.onDoubleTapLike}
          coverMessage={props.coverMessage}
          onReveal={props.onRevealPhoto}
        />
        <VStack alignment="leading" spacing="xxs" frame={{ maxWidth: 'infinity' }}>
          <PostActionBar
            isLiked={props.isLiked}
            isBookmarked={props.isBookmarked}
            onLike={props.onLike}
            onComment={noop}
            onShare={noop}
            onBookmark={props.onBookmark}
          />
          <Text style="caption">{props.likesLine}</Text>
          <HStack spacing="xxs" alignment="firstTextBaseline">
            <Text style="body">
              <b>@{props.author}</b>
              {props.caption !== null && ` ${props.caption}`}
            </Text>
          </HStack>
          {props.fieldLines.map((line) => (
            <Text key={line} style="body" color="secondary">
              {line}
            </Text>
          ))}
          <Text style="caption" color="secondary">
            {props.postedAgo}
          </Text>
          {/* Creative Commons attribution, which must stay visible; kept off the photo. */}
          {props.photo.kind === 'remote' && (
            <Text style="caption2" color="tertiary" lineLimit={1} frame={{ maxWidth: 'infinity' }}>
              {props.photo.credit}
            </Text>
          )}
        </VStack>
      </VStack>
    </VStack>
  );
}
