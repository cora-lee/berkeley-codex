import { VStack } from '../ui/primitives';
import { TopBarSpacer } from '../ui/components/TopBar';
import { TopBarScrollView } from '../ui/components/TopBarScrollView';
import { GridPostCard } from '../ui/components/GridPostCard';
import type { PostProfile } from '../models/Navigation';
import { usePhotoPostViewModel } from '../viewmodels/usePhotoPostViewModel';

/**
 * A photo tapped on a profile's grid, opened as a post with the rest of the grid below it.
 * Swift: a `ScrollView { LazyVStack { ForEach(posts) { GridPostCard } } }` pushed on the tab's `NavigationStack`.
 */
export function PhotoPostScreen({ profile, photoId }: { profile: PostProfile; photoId: string }) {
  const { state, actions } = usePhotoPostViewModel(profile, photoId);
  return (
    <TopBarScrollView onBack={actions.back} title={state.title}>
      <VStack spacing="none">
        <TopBarSpacer />
        {state.posts.map((post) => (
          <GridPostCard
            key={post.id}
            avatar={state.avatar}
            handle={state.handle}
            subtitle={post.subtitle}
            photoUrl={post.photoUrl}
            author={post.author}
            dateLine={post.dateLine}
            credit={post.credit}
            coverMessage={post.coverMessage}
            onOpenProfile={actions.back}
            onRevealPhoto={() => actions.revealPhoto(post.id)}
          />
        ))}
        <VStack frame={{ height: 'tabBarClearance' }} />
      </VStack>
    </TopBarScrollView>
  );
}
