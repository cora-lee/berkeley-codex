import { ScrollView, VStack, ZStack } from '../ui/primitives';
import { TopBar, TopBarSpacer } from '../ui/components/TopBar';
import { PostCard } from '../ui/components/PostCard';
import { useFeedViewModel } from '../viewmodels/useFeedViewModel';

/** Figma: "FEED VIEW". */
export function FeedScreen() {
  const { state, actions } = useFeedViewModel();
  return (
    <ZStack alignment="top" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <ScrollView>
        <VStack spacing="m" padding={{ horizontal: 'xl', top: 'm' }}>
          <TopBarSpacer />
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
      <TopBar title={state.title} actionTitle="OPEN CAMERA +" onAction={actions.openCamera} />
    </ZStack>
  );
}
