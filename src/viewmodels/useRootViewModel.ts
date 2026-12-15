import { useAppStore } from './AppStore';
import type { AppTab, PostProfile, Route } from '../models/Navigation';

let routeCounter = 0;

export function makePlantDetailRoute(speciesId: string): Route {
  routeCounter += 1;
  return { id: `route-${routeCounter}`, kind: 'plantDetail', speciesId };
}

export function makeAnimalDetailRoute(animalId: string): Route {
  routeCounter += 1;
  return { id: `route-${routeCounter}`, kind: 'animalDetail', animalId };
}

export function makeEventDetailRoute(eventId: string): Route {
  routeCounter += 1;
  return { id: `route-${routeCounter}`, kind: 'eventDetail', eventId };
}

export function makeSunsetDetailRoute(): Route {
  routeCounter += 1;
  return { id: `route-${routeCounter}`, kind: 'sunsetDetail' };
}

export function makePhotoPostRoute(profile: PostProfile, photoId: string): Route {
  routeCounter += 1;
  return { id: `route-${routeCounter}`, kind: 'photoPost', profile, photoId };
}

export function makeQuestDetailRoute(questId: string): Route {
  routeCounter += 1;
  return { id: `route-${routeCounter}`, kind: 'questDetail', questId };
}

export function makeSettingsRoute(): Route {
  routeCounter += 1;
  return { id: `route-${routeCounter}`, kind: 'settings' };
}

export function useRootViewModel() {
  const { state, dispatch } = useAppStore();
  return {
    state: {
      session: state.session,
      selectedTab: state.selectedTab,
      paths: state.paths,
      isCameraPresented: state.isCameraPresented,
      isEventComposerPresented: state.eventComposerDate !== null,
    },
    actions: {
      selectTab: (tab: AppTab) => dispatch({ type: 'selectTab', tab }),
      pop: () => dispatch({ type: 'pop' }),
      presentCamera: () => dispatch({ type: 'presentCamera' }),
      dismissCamera: () => dispatch({ type: 'dismissCamera' }),
    },
  };
}
