import { SafeAreaInset, ScrollView, VStack } from '../ui/primitives';
import { ScreenHeader } from '../ui/components/ScreenHeader';
import { PostCard } from '../ui/components/PostCard';
import { useFeedViewModel } from '../viewmodels/useFeedViewModel';

/** Figma: "FEED VIEW". */
export function FeedScreen() {
  const { state, actions } = useFeedViewModel();
  return (
    <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <SafeAreaInset edge="top" />
      <ScreenHeader title={state.title} actionTitle="OPEN CAMERA +" onAction={actions.openCamera} />
      <ScrollView>
        <VStack spacing="m" padding={{ horizontal: 'xl', top: 'xxl' }}>
          {state.posts.map(({ post, codexTag, scientificName, glyph, statsLine, captionLine }) => (
            <PostCard
              key={post.id}
              glyph={glyph}
              handle={post.speciesHandle}
              subtitle={`${scientificName} · ${post.location}`}
              photo={post.photo}
              codexTag={codexTag}
              statsLine={statsLine}
              captionLine={captionLine}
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
    </VStack>
  );
}
