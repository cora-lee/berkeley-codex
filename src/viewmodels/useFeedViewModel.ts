import { useAppStore } from './AppStore';
import { makePlantDetailRoute } from './useRootViewModel';
import { formatCodexTag } from '../logic/codex';
import type { PlantGlyph } from '../models/Species';
import type { Post } from '../models/Post';

export interface FeedPostState {
  post: Post;
  codexTag: string;
  scientificName: string;
  glyph: PlantGlyph;
  statsLine: string;
  captionLine: string;
}

export function useFeedViewModel() {
  const { state, dispatch } = useAppStore();

  const posts: FeedPostState[] = state.posts.flatMap((post) => {
    const species = state.species.find((s) => s.id === post.speciesId);
    if (!species) return [];
    const caption = post.caption ? `${post.caption} ` : '';
    return [
      {
        post,
        codexTag: formatCodexTag(species.number),
        scientificName: species.scientificName,
        glyph: species.glyph,
        statsLine: `${post.likeCount} likes · collected by ${post.collectedByCount}`,
        captionLine: `${caption}Spotted by @${post.authorHandle} · ${post.postedAgo}`,
      },
    ];
  });

  return {
    state: { title: 'Feed', posts },
    actions: {
      openCamera: () => dispatch({ type: 'presentCamera' }),
      toggleLike: (postId: string) => dispatch({ type: 'toggleLike', postId }),
      /** Double-tap only ever likes, never unlikes (Instagram behaviour). */
      likeIfNeeded: (postId: string) => {
        const post = state.posts.find((p) => p.id === postId);
        if (post && !post.isLiked) dispatch({ type: 'toggleLike', postId });
      },
      toggleBookmark: (postId: string) => dispatch({ type: 'toggleBookmark', postId }),
      openEntry: (speciesId: string) => dispatch({ type: 'push', route: makePlantDetailRoute(speciesId) }),
    },
  };
}
