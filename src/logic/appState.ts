import type { CareReport } from '../models/CareReport';
import type { CodexEntry, CodexSort } from '../models/CodexEntry';
import type { AppTab, Route } from '../models/Navigation';
import type { Post } from '../models/Post';
import type { Species } from '../models/Species';
import type { User } from '../models/User';
import type { Animal, AnimalEntry, Kingdom } from '../models/Animal';
import { seedAnimalCodex, seedAnimals } from './animalData';
import { currentUser, seedCodex, seedPosts, seedSpecies } from './sampleData';

/** Swift: `enum SessionState { case signedOut, signedIn }` */
/** Which collection card is shown. Swift: `struct CardRef: Hashable`. */
export interface CardRef {
  kingdom: Kingdom;
  id: string;
}

export type SessionState = 'signedOut' | 'signedIn';

/** The app-wide model. Swift: an `@Observable final class AppModel` injected via `.environment`. */
export interface AppState {
  session: SessionState;
  user: User;
  selectedTab: AppTab;
  paths: Record<AppTab, Route[]>;
  isCameraPresented: boolean;
  /** Species or animal whose collection card is shown full screen, or null. */
  presentedCard: CardRef | null;
  /** Photos the user took, by species id, as data URLs. Swift: saved to the app's photo store. */
  capturedPhotos: Record<string, string>;
  /** Selected tab inside My Codex. */
  codexKingdom: Kingdom;
  animals: Animal[];
  animalCodex: AnimalEntry[];
  species: Species[];
  codex: CodexEntry[];
  posts: Post[];
  codexSort: CodexSort;
  careReports: CareReport[];
}

export type AppAction =
  | { type: 'signIn' }
  | { type: 'signOut' }
  | { type: 'selectTab'; tab: AppTab }
  | { type: 'push'; route: Route }
  | { type: 'pop' }
  | { type: 'presentCamera' }
  | { type: 'presentCard'; card: CardRef }
  | { type: 'setKingdom'; kingdom: Kingdom }
  | { type: 'dismissCard' }
  | { type: 'dismissCamera' }
  | { type: 'toggleLike'; postId: string }
  | { type: 'toggleBookmark'; postId: string }
  | { type: 'collect'; speciesId: string; foundAt: string; photoUrl?: string }
  | { type: 'revealInCodex'; route: Route }
  | { type: 'setSort'; sort: CodexSort }
  | { type: 'reportCare'; report: CareReport };

export const emptyPaths: Record<AppTab, Route[]> = { feed: [], map: [], codex: [] };

export const initialAppState: AppState = {
  session: 'signedOut',
  user: currentUser,
  selectedTab: 'feed',
  paths: emptyPaths,
  isCameraPresented: false,
  presentedCard: null,
  capturedPhotos: {},
  codexKingdom: 'plants',
  animals: seedAnimals,
  animalCodex: seedAnimalCodex,
  species: seedSpecies,
  codex: seedCodex,
  posts: seedPosts,
  codexSort: 'numberAscending',
  careReports: [],
};

function updatePost(posts: Post[], postId: string, update: (post: Post) => Post): Post[] {
  return posts.map((post) => (post.id === postId ? update(post) : post));
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'signIn':
      return { ...state, session: 'signedIn' };
    case 'signOut':
      return { ...initialAppState };
    case 'selectTab':
      // Re-selecting the current tab pops its stack to root, like UIKit/SwiftUI TabView.
      if (action.tab === state.selectedTab) {
        return { ...state, paths: { ...state.paths, [action.tab]: [] } };
      }
      return { ...state, selectedTab: action.tab };
    case 'push': {
      const tab = state.selectedTab;
      return { ...state, paths: { ...state.paths, [tab]: [...state.paths[tab], action.route] } };
    }
    case 'pop': {
      const tab = state.selectedTab;
      return { ...state, paths: { ...state.paths, [tab]: state.paths[tab].slice(0, -1) } };
    }
    case 'presentCard':
      return { ...state, presentedCard: action.card };
    case 'setKingdom':
      return { ...state, codexKingdom: action.kingdom };
    case 'dismissCard':
      return { ...state, presentedCard: null };
    case 'presentCamera':
      return { ...state, isCameraPresented: true };
    case 'dismissCamera':
      return { ...state, isCameraPresented: false };
    case 'toggleLike':
      return {
        ...state,
        posts: updatePost(state.posts, action.postId, (post) => ({
          ...post,
          isLiked: !post.isLiked,
          likeCount: post.likeCount + (post.isLiked ? -1 : 1),
        })),
      };
    case 'toggleBookmark':
      return {
        ...state,
        posts: updatePost(state.posts, action.postId, (post) => ({ ...post, isBookmarked: !post.isBookmarked })),
      };
    case 'collect':
      return {
        ...state,
        codex: state.codex.map((entry) =>
          entry.speciesId === action.speciesId
            ? { ...entry, status: 'collected', foundAt: action.foundAt, foundOn: 'now' }
            : entry,
        ),
        capturedPhotos: action.photoUrl ? { ...state.capturedPhotos, [action.speciesId]: action.photoUrl } : state.capturedPhotos,
      };
    case 'revealInCodex':
      // Dismiss the camera, jump to the Codex tab and show the entry on top of its root.
      return {
        ...state,
        isCameraPresented: false,
        selectedTab: 'codex',
        paths: { ...state.paths, codex: [action.route] },
      };
    case 'setSort':
      return { ...state, codexSort: action.sort };
    case 'reportCare':
      return { ...state, careReports: [...state.careReports, action.report] };
  }
}
