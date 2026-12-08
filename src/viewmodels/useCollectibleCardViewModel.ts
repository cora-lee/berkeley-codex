import { useMemo } from 'react';
import { useAppStore } from './AppStore';
import { makeAnimalDetailRoute, makePlantDetailRoute } from './useRootViewModel';
import { makeAnimalCard, makeCollectibleCard } from '../logic/collectibleCard';
import { guideFor, heroPhoto, photoSource } from '../logic/plantGuide';
import type { PhotoSource } from '../models/Photo';
import { cardPhotoFor } from '../logic/cardPhotoData';

/** The full screen collection card. Swift: `@Observable final class CollectibleCardViewModel`. */
export function useCollectibleCardViewModel() {
  const { state, dispatch } = useAppStore();
  const now = useMemo(() => new Date(), []);
  const ref = state.presentedCard;
  const speciesId = ref?.kingdom === 'plants' ? ref.id : null;

  const card = useMemo(() => {
    if (ref?.kingdom === 'animals') {
      const animal = state.animals.find((a) => a.id === ref.id);
      const entry = state.animalCodex.find((e) => e.animalId === ref.id);
      return animal && entry ? makeAnimalCard(animal, entry, cardPhotoFor(animal.id)) : null;
    }
    if (!speciesId) return null;
    const species = state.species.find((s) => s.id === speciesId);
    const entry = state.codex.find((e) => e.speciesId === speciesId);
    if (!species || !entry) return null;
    const guide = guideFor(speciesId);
    // No camera roll in the prototype: the user's own post if there is one, else the best community photo.
    // The card keeps the photo it was collected with: the user's first of this plant.
    const captured = state.capturedPhotos.find((p) => p.speciesId === speciesId);
    const own: PhotoSource | null = captured
      ? { kind: 'remote', url: captured.url, credit: 'Your photo' }
      : (state.posts.find((p) => p.authorHandle === state.user.handle && p.subjectId === speciesId)?.photo ?? null);
    const community = heroPhoto(guide, now);
    const photo: PhotoSource | null = own ?? (community ? photoSource(community, 'medium') : cardPhotoFor(speciesId));
    return makeCollectibleCard(species, entry, photo, guide?.invasive?.rating ?? null);
  }, [ref, speciesId, state.animals, state.animalCodex, state.species, state.capturedPhotos, state.codex, state.posts, state.user.handle, now]);

  return {
    state: { card, isPresented: card !== null, canViewProfile: ref !== null },
    actions: {
      dismiss: () => dispatch({ type: 'dismissCard' }),
      viewEntry: () => {
        if (!ref) return;
        dispatch({ type: 'dismissCard' });
        dispatch({ type: 'push', route: ref.kingdom === 'plants' ? makePlantDetailRoute(ref.id) : makeAnimalDetailRoute(ref.id) });
      },
    },
  };
}
