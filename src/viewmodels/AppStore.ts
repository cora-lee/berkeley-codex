import { createContext, createElement, useContext, useReducer, type Dispatch, type ReactNode } from 'react';
import { appReducer, initialAppState, type AppAction, type AppState } from '../logic/appState';

interface AppStoreValue {
  state: AppState;
  dispatch: Dispatch<AppAction>;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

/** Swift: `.environment(appModel)` at the root of the scene. */
export function AppStoreProvider({ children, initialState = initialAppState }: { children: ReactNode; initialState?: AppState }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return createElement(AppStoreContext.Provider, { value: { state, dispatch } }, children);
}

/** Swift: `@Environment(AppModel.self) private var appModel` */
export function useAppStore(): AppStoreValue {
  const store = useContext(AppStoreContext);
  if (!store) throw new Error('useAppStore must be used inside <AppStoreProvider>');
  return store;
}
