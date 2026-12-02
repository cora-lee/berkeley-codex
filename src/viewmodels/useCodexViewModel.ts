import { useMemo } from 'react';
import { useAppStore } from './AppStore';
import { makePlantDetailRoute } from './useRootViewModel';
import { codexProgress, sortCodex, type CodexItem } from '../logic/codex';
import { guideFor, heroPhoto, photoSource } from '../logic/plantGuide';
import { CATALOG_TOTAL, USER_POST_COUNT } from '../logic/sampleData';
import type { PhotoSource } from '../models/Photo';

export function useCodexViewModel() {
  const { state, dispatch } = useAppStore();
  const now = useMemo(() => new Date(), []);

  const items: CodexItem[] = state.codex.flatMap((entry) => {
    const species = state.species.find((s) => s.id === entry.speciesId);
    return species ? [{ entry, species }] : [];
  });
  const progress = codexProgress(items, CATALOG_TOTAL, USER_POST_COUNT);

  // Collected cards first, then the backs of the ones still to find.
  const cards = sortCodex(items, 'name')
    .sort((a, b) => (a.entry.status === b.entry.status ? a.species.number - b.species.number : a.entry.status === 'collected' ? -1 : 1))
    .map(({ entry, species }) => {
      // The prototype has no camera roll: use the user's own feed photo when there is one, else a community photo.
      const own = state.posts.find((post) => post.authorHandle === state.user.handle && post.speciesId === species.id)?.photo ?? null;
      const community = heroPhoto(guideFor(species.id), now);
      const photo: PhotoSource | null = own ?? (community ? photoSource(community, 'small') : null);
      return {
        id: entry.id,
        speciesId: species.id,
        name: species.commonName,
        photo,
        glyph: species.glyph,
        isCollected: entry.status === 'collected',
        isRare: species.isRare,
      };
    });

  return {
    state: {
      title: 'My Codex',
      user: state.user,
      stats: [
        { id: 'collected', value: `${progress.collectedCount}/${progress.totalCount}`, label: 'collected' },
        { id: 'posts', value: String(progress.postCount), label: 'posts' },
        { id: 'rare', value: String(progress.rareCount), label: 'rare' },
      ],
      cards,
    },
    actions: {
      openCamera: () => dispatch({ type: 'presentCamera' }),
      // Collected plants pop up as a trading card; undiscovered ones go to their page.
      openEntry: (speciesId: string) => {
        const isCollected = state.codex.some((e) => e.speciesId === speciesId && e.status === 'collected');
        dispatch(isCollected ? { type: 'presentCard', speciesId } : { type: 'push', route: makePlantDetailRoute(speciesId) });
      },
    },
  };
}
