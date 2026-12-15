import { useAppStore } from './AppStore';

/** Swift: `@Observable final class LoginViewModel`. */
export function useLoginViewModel() {
  const { dispatch } = useAppStore();
  return {
    state: {
      brand: 'Fawn',
    },
    actions: {
      getStarted: () => dispatch({ type: 'signIn' }),
      signIn: () => dispatch({ type: 'signIn' }),
    },
  };
}
