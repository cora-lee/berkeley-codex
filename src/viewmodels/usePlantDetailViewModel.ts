import { useAppStore } from './AppStore';
import { formatCodexTag, formatNativeStatus } from '../logic/codex';
import type { DetailRowData } from '../models/DetailRow';

export function usePlantDetailViewModel(speciesId: string) {
  const { state, dispatch } = useAppStore();
  const species = state.species.find((s) => s.id === speciesId);
  const entry = state.codex.find((e) => e.speciesId === speciesId);
  const isCollected = entry?.status === 'collected';
  const collectorCount = state.posts.find((p) => p.speciesId === speciesId)?.collectedByCount;
  // Undiscovered species stay hidden unless someone has already posted them to the feed.
  const isRevealed = isCollected || collectorCount !== undefined;

  const details: DetailRowData[] = species
    ? [
        { id: 'family', label: 'FAMILY', value: species.family },
        { id: 'native', label: 'NATIVE', value: formatNativeStatus(species.nativeStatus) },
        { id: 'blooms', label: 'BLOOMS', value: species.blooms },
        {
          id: 'found',
          label: 'FOUND',
          value: isCollected && entry ? `${entry.foundAt ?? ''} · ${entry.foundOn ?? ''}` : 'Not yet',
        },
      ]
    : [];

  return {
    state: {
      species,
      isCollected,
      isRevealed,
      codexTag: species ? formatCodexTag(species.number) : '',
      statusBadge: isCollected ? 'COLLECTED ✦' : 'NOT COLLECTED',
      eyebrow: collectorCount
        ? `COLLECTED BY ${collectorCount}${species?.isRare ? ' · RARE' : ''}`
        : species?.isRare
          ? 'RARE SPECIES'
          : 'CAMPUS SPECIES',
      details,
    },
    actions: {
      back: () => dispatch({ type: 'pop' }),
      openCamera: () => dispatch({ type: 'presentCamera' }),
    },
  };
}
