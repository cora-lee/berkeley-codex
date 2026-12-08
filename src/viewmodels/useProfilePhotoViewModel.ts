import { useAppStore } from './AppStore';

/** The enlarged profile photo over a plant or animal page. Swift: `@Observable final class ProfilePhotoViewModel`. */
export function useProfilePhotoViewModel() {
  const { state, dispatch } = useAppStore();
  const photo = state.presentedProfilePhoto;
  return {
    state: { photo, isPresented: photo !== null },
    actions: {
      dismiss: () => dispatch({ type: 'dismissProfilePhoto' }),
    },
  };
}
