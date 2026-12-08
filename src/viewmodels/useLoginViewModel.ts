import { useMemo } from 'react';
import { useAppStore } from './AppStore';
import { guideFor, heroPhoto, photoUrl } from '../logic/plantGuide';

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

  return {
    state: {
      brand: 'Fawn',
      version: 'v0.1',
      headline: 'Making campus nature visible, so everyone can respond with care.',
      tiles,
    },
    actions: {
      getStarted: () => dispatch({ type: 'signIn' }),
      signIn: () => dispatch({ type: 'signIn' }),
    },
  };
}
