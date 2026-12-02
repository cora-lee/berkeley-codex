import { useState } from 'react';
import { ScrollView, VStack, ZStack } from '../ui/primitives';
import { TopBar, TopBarSpacer } from '../ui/components/TopBar';
import { PostCard } from '../ui/components/PostCard';
import { useFeedViewModel } from '../viewmodels/useFeedViewModel';

/** Figma: "FEED VIEW". */
export function FeedScreen() {
  const { state, actions } = useFeedViewModel();
  const [isScrolled, setIsScrolled] = useState(false);
  return (
    <ZStack alignment="top" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <ScrollView onScrolledChange={setIsScrolled}>
        <VStack spacing="none">
          <TopBarSpacer />
          {state.posts.map(({ post, glyph, likesLine, caption }) => (
            <PostCard
              key={post.id}
              glyph={glyph}
              handle={post.speciesHandle}
              location={post.location}
              photo={post.photo}
              likesLine={likesLine}
              author={post.authorHandle}
              caption={caption}
              postedAgo={post.postedAgo}
              isLiked={post.isLiked}
              isBookmarked={post.isBookmarked}
              onOpen={() => actions.openEntry(post.speciesId)}
              onLike={() => actions.toggleLike(post.id)}
              onDoubleTapLike={() => actions.likeIfNeeded(post.id)}
              onBookmark={() => actions.toggleBookmark(post.id)}
            />
          ))}
          <VStack frame={{ height: 'tabBarClearance' }} />
        </VStack>
      </ScrollView>
      <TopBar isScrolled={isScrolled} title={state.title} actionTitle="Camera" actionIcon="iconCamera" onAction={actions.openCamera} />
    </ZStack>
  );
}
