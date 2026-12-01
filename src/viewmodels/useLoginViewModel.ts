import { useMemo } from 'react';
import { useAppStore } from './AppStore';
import { guideFor, heroPhoto, photoUrl } from '../logic/plantGuide';
import { plantGuides } from '../logic/plantGuideData';
import { seedSightings } from '../logic/sampleData';

export interface IntroTile {
  id: string;
  photoUrl: string;
  label: string;
}

/** Species shown in the intro mosaic: the ones a first-week student is most likely to walk past. */
const INTRO_SPECIES = [27, 3, 14, 2, 7, 16, 21, 22];

/** Swift: `@Observable final class LoginViewModel`. */
export function useLoginViewModel() {
  const { state, dispatch } = useAppStore();
  const now = useMemo(() => new Date(), []);

  const tiles: IntroTile[] = INTRO_SPECIES.flatMap((number): IntroTile[] => {
    const species = state.species.find((s) => s.number === number);
    const photo = species ? heroPhoto(guideFor(species.id), now) : null;
    return species && photo ? [{ id: species.id, photoUrl: photoUrl(photo, 'small'), label: species.commonName }] : [];
  });

  const photoCount = plantGuides.reduce((sum, guide) => sum + guide.photos.length, 0);

  return {
    state: {
      brand: 'BERKELEY CODEX',
      version: 'v0.1',
      headline: 'Collect the campus, one plant at a time.',
      subheadline: 'Point your camera at a leaf. Identify it, pin it to the map, and add it to your codex.',
      stats: `${state.species.length} SPECIES · ${photoCount} PHOTOS · ${seedSightings.length} PINS`,
      tiles,
    },
    actions: {
      getStarted: () => dispatch({ type: 'signIn' }),
      signIn: () => dispatch({ type: 'signIn' }),
    },
  };
}
