import { useAppStore } from './AppStore';
import type { AppTab, Route } from '../models/Navigation';

let routeCounter = 0;

export function makePlantDetailRoute(speciesId: string): Route {
  routeCounter += 1;
  return { id: `route-${routeCounter}`, kind: 'plantDetail', speciesId };
}

export function makeAnimalDetailRoute(animalId: string): Route {
  routeCounter += 1;
  return { id: `route-${routeCounter}`, kind: 'animalDetail', animalId };
}

export function useRootViewModel() {
  const { state, dispatch } = useAppStore();
  return {
    state: {
      session: state.session,
      selectedTab: state.selectedTab,
      paths: state.paths,
      isCameraPresented: state.isCameraPresented,
    },
    actions: {
      selectTab: (tab: AppTab) => dispatch({ type: 'selectTab', tab }),
      pop: () => dispatch({ type: 'pop' }),
      presentCamera: () => dispatch({ type: 'presentCamera' }),
      dismissCamera: () => dispatch({ type: 'dismissCamera' }),
    },
  };
}
