import { useAppStore } from './AppStore';
import { makePlantDetailRoute } from './useRootViewModel';
import { codexProgress, nextSort, sortCodex, sortLabel, type CodexItem } from '../logic/codex';
import { CATALOG_TOTAL, USER_POST_COUNT } from '../logic/sampleData';

export function useCodexViewModel() {
  const { state, dispatch } = useAppStore();

  const items: CodexItem[] = state.codex.flatMap((entry) => {
    const species = state.species.find((s) => s.id === entry.speciesId);
    return species ? [{ entry, species }] : [];
  });

  return {
    state: {
      title: 'My Codex',
      user: state.user,
      joinedLine: `Joined ${state.user.joined} · ${state.user.hometown}`,
      progress: codexProgress(items, CATALOG_TOTAL, USER_POST_COUNT),
      items: sortCodex(items, state.codexSort),
      sortLabel: sortLabel(state.codexSort),
    },
    actions: {
      openCamera: () => dispatch({ type: 'presentCamera' }),
      cycleSort: () => dispatch({ type: 'setSort', sort: nextSort(state.codexSort) }),
      // Collected plants open as a collection card; undiscovered ones go straight to their entry.
      openEntry: (speciesId: string) => {
        const isCollected = state.codex.some((e) => e.speciesId === speciesId && e.status === 'collected');
        dispatch(isCollected ? { type: 'presentCard', speciesId } : { type: 'push', route: makePlantDetailRoute(speciesId) });
      },
    },
  };
}
