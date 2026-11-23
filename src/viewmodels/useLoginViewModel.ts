import { useAppStore } from './AppStore';

export function useLoginViewModel() {
  const { dispatch } = useAppStore();
  return {
    state: {
      brand: 'BERKELEY CODEX',
      version: 'v0.1',
      headline: 'Lorem ipsum dolor seek amet.',
      subheadline: 'Point your camera at a leaf. Identify it, pin it to the map, and collect it into your codex.',
    },
    actions: {
      getStarted: () => dispatch({ type: 'signIn' }),
      signIn: () => dispatch({ type: 'signIn' }),
    },
  };
}
