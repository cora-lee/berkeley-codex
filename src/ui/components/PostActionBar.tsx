import { motion } from 'framer-motion';
import { HStack, Spacer } from '../primitives';
import { spring } from '../motion';
import { IconButton } from './IconButton';

export interface PostActionBarProps {
  isLiked: boolean;
  isBookmarked: boolean;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
  onBookmark: () => void;
}

/** Like · comment · share on the leading edge, bookmark trailing. */
export function PostActionBar({ isLiked, isBookmarked, onLike, onComment, onShare, onBookmark }: PostActionBarProps) {
  return (
    <HStack spacing="m" frame={{ maxWidth: 'infinity' }}>
      <motion.div key={`heart-${isLiked}`}initial={{ scale: isLiked ? 0.6 : 1 }} animate={{ scale: 1 }} transition={spring('bouncy')}>
        <IconButton
          icon={isLiked ? 'iconHeartFill' : 'iconHeart'}
          tint={isLiked ? 'destructive' : 'primary'}
          accessibilityLabel={isLiked ? 'Unlike' : 'Like'}
          onTap={onLike}
        />
      </motion.div>
      <IconButton icon="iconComment" accessibilityLabel="Comment" onTap={onComment} />
      {/* NATIVE: ShareLink / UIActivityViewController — see NATIVE_TODO.md */}
      <IconButton icon="iconShare" accessibilityLabel="Share" onTap={onShare} />
      <Spacer />
      <motion.div key={`bookmark-${isBookmarked}`}initial={{ scale: isBookmarked ? 0.6 : 1 }} animate={{ scale: 1 }} transition={spring('bouncy')}>
        <IconButton
          icon={isBookmarked ? 'iconBookmarkFill' : 'iconBookmark'}
          accessibilityLabel={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
          onTap={onBookmark}
        />
      </motion.div>
    </HStack>
  );
}
