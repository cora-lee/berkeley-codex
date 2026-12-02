import { useAppStore } from './AppStore';
import { makePlantDetailRoute } from './useRootViewModel';
import { codexProgress, formatCodexNumber, nextSort, sortCodex, sortLabel, type CodexItem } from '../logic/codex';
import { CATALOG_TOTAL, USER_POST_COUNT } from '../logic/sampleData';
import { ANIMAL_CATALOG_TOTAL } from '../logic/animalData';
import type { Animal, AnimalEntry, Kingdom } from '../models/Animal';
import type { CodexGridItem } from '../ui/components/CodexGrid';
import type { CodexProgress, CodexSort } from '../models/CodexEntry';
import { stitchAnimal, stitchPlant } from '../ui/glyphs';

interface AnimalItem {
  entry: AnimalEntry;
  animal: Animal;
}

function sortAnimals(items: AnimalItem[], sort: CodexSort): AnimalItem[] {
  const sorted = [...items];
  if (sort === 'numberDescending') return sorted.sort((a, b) => b.animal.number - a.animal.number);
  if (sort === 'name')
    return sorted.sort((a, b) => {
      if (a.entry.status !== b.entry.status) return a.entry.status === 'collected' ? -1 : 1;
      return a.animal.commonName.localeCompare(b.animal.commonName);
    });
  return sorted.sort((a, b) => a.animal.number - b.animal.number);
}

export function useCodexViewModel() {
  const { state, dispatch } = useAppStore();

  const plants: CodexItem[] = state.codex.flatMap((entry) => {
    const species = state.species.find((s) => s.id === entry.speciesId);
    return species ? [{ entry, species }] : [];
  });
  const animals: AnimalItem[] = state.animalCodex.flatMap((entry) => {
    const animal = state.animals.find((a) => a.id === entry.animalId);
    return animal ? [{ entry, animal }] : [];
  });

  const plantProgress = codexProgress(plants, CATALOG_TOTAL, USER_POST_COUNT);
  const collectedAnimals = animals.filter((a) => a.entry.status === 'collected');
  const collectedCount = plantProgress.collectedCount + collectedAnimals.length;
  const totalCount = CATALOG_TOTAL + ANIMAL_CATALOG_TOTAL;
  const progress: CodexProgress = {
    collectedCount,
    totalCount,
    postCount: USER_POST_COUNT,
    rareCount: plantProgress.rareCount + collectedAnimals.filter((a) => a.animal.isRare).length,
    fraction: collectedCount / totalCount,
  };

  const kingdom: Kingdom = state.codexKingdom;
  const gridItems: CodexGridItem[] =
    kingdom === 'plants'
      ? sortCodex(plants, state.codexSort).map(({ entry, species }) => ({
          id: entry.id,
          targetId: species.id,
          numberLabel: formatCodexNumber(species.number),
          status: entry.status,
          art: stitchPlant[species.glyph],
        }))
      : sortAnimals(animals, state.codexSort).map(({ entry, animal }) => ({
          id: entry.id,
          targetId: animal.id,
          numberLabel: formatCodexNumber(animal.number),
          // Animals without stitch art yet stay "?" even if seen.
          status: animal.glyph ? entry.status : 'undiscovered',
          art: animal.glyph ? stitchAnimal[animal.glyph] : 'stitchGround',
        }));

  return {
    state: {
      title: 'My Codex',
      user: state.user,
      joinedLine: `Joined ${state.user.joined} · ${state.user.hometown}`,
      progress,
      progressCaption: `${plantProgress.collectedCount} plants · ${collectedAnimals.length} animals`,
      kingdom,
      tabs: [
        { kingdom: 'plants' as const, title: 'Plants', count: plantProgress.collectedCount },
        { kingdom: 'animals' as const, title: 'Animals', count: collectedAnimals.length },
      ],
      gridItems,
      sortLabel: sortLabel(state.codexSort),
    },
    actions: {
      openCamera: () => dispatch({ type: 'presentCamera' }),
      cycleSort: () => dispatch({ type: 'setSort', sort: nextSort(state.codexSort) }),
      selectKingdom: (next: Kingdom) => dispatch({ type: 'setKingdom', kingdom: next }),
      // Collected entries open as a collection card; undiscovered plants go to their entry, undiscovered animals do nothing yet.
      openEntry: (targetId: string) => {
        if (kingdom === 'animals') {
          const item = animals.find((a) => a.animal.id === targetId);
          if (item && item.entry.status === 'collected' && item.animal.glyph) {
            dispatch({ type: 'presentCard', card: { kingdom: 'animals', id: targetId } });
          }
          return;
        }
        const isCollected = state.codex.some((e) => e.speciesId === targetId && e.status === 'collected');
        dispatch(
          isCollected
            ? { type: 'presentCard', card: { kingdom: 'plants', id: targetId } }
            : { type: 'push', route: makePlantDetailRoute(targetId) },
        );
      },
    },
  };
}
