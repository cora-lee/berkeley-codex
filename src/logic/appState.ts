import type { CareReport } from '../models/CareReport';
import type { SiteCheckAnswer, SiteReport } from '../models/SiteReport';
import type { CodexEntry, CodexSort, ProfileSection } from '../models/CodexEntry';
import type { AppTab, Route } from '../models/Navigation';
import type { CapturedPhoto, ProfilePhotoRef } from '../models/Photo';
import type { Post } from '../models/Post';
import type { Species } from '../models/Species';
import type { User } from '../models/User';
import type { SettingToggle, UserSettings } from '../models/UserSettings';
import type { Animal, AnimalEntry, Kingdom } from '../models/Animal';
import type { DemoTimeline } from '../models/DemoTimeline';
import type { CampusAlertState } from '../models/WeatherAlert';
import type { CampusEvent, EventPhoto } from '../models/CampusEvent';
import type { CameraPurpose } from '../models/Camera';
import type { SunsetPhoto } from '../models/Sunset';
import type { Badge, BadgePresentation, EarnedBadge, Quest, QuestPhoto, QuestSpotRef } from '../models/Quest';
import { seedBadges, seedEarnedBadges, seedQuestPhotos, seedQuests } from './questData';
import { isQuestComplete } from './quests';
import { seedEvents } from './eventData';
import { seedSiteReports } from './siteReportData';
import { checkedSiteReport } from './siteReport';
import { seedAnimalCodex, seedAnimals } from './animalData';
import { currentUser, seedCodex, seedPosts, seedSpecies } from './sampleData';
import { localIsoDate, timelineForNow } from './demoTimeline';
import { defaultSettings } from './settings';

/** Swift: `enum SessionState { case signedOut, signedIn }` */
/** Which collection card is shown. Swift: `struct CardRef: Hashable`. */
export interface CardRef {
  kingdom: Kingdom;
  id: string;
}

/**
 * What the Map tab should select and fly to: a species' or animal's nearest pin ("Find it" on a profile),
 * a maintenance request (a row on My Fawns' Maintenance tab), or a quest spot ("Show on map" on a quest).
 * Swift: `enum MapFocus: Hashable { case subject(kingdom: Kingdom, id: String), report(id: String), quest(id: String, spotId: String?) }`
 */
export type MapFocus =
  | { kind: 'subject'; kingdom: Kingdom; id: string }
  | { kind: 'report'; reportId: string }
  /** A quest's spot, or (with no spot) the nearest one still to photograph. */
  | { kind: 'quest'; questId: string; spotId: string | null };

export type SessionState = 'signedOut' | 'signedIn';

/** The app-wide model. Swift: an `@Observable final class AppModel` injected via `.environment`. */
export interface AppState {
  session: SessionState;
  user: User;
  selectedTab: AppTab;
  paths: Record<AppTab, Route[]>;
  isCameraPresented: boolean;
  /** Plant the camera was opened for ("Add photos" on its profile), so the result is that plant. Null opens it cold. */
  cameraSpeciesId: string | null;
  /** Identify a plant, post to tonight's sunset, or photograph a quest spot. */
  cameraPurpose: CameraPurpose;
  /** The quest spot the camera was opened for, while `cameraPurpose` is `quest`. */
  cameraQuestSpot: QuestSpotRef | null;
  /** Sunset photos the student posted, oldest first. Swift: uploaded to the backend with the evening's date. */
  ownSunsetPhotos: SunsetPhoto[];
  /** Species or animal whose collection card is shown full screen, or null. */
  presentedCard: CardRef | null;
  /** Profile photo tapped on a plant or animal page, shown enlarged; null when none. */
  presentedProfilePhoto: ProfilePhotoRef | null;
  /** Set by "Find it" on a profile; the Map tab selects the nearest pin for it, then clears it. */
  mapFocus: MapFocus | null;
  /** Every photo the user took, oldest first; a plant can have many. Swift: saved to the app's photo store. */
  capturedPhotos: CapturedPhoto[];
  /** Selected tab inside My Fawns. */
  profileSection: ProfileSection;
  animals: Animal[];
  animalCodex: AnimalEntry[];
  species: Species[];
  codex: CodexEntry[];
  posts: Post[];
  /** Covered (graphic) post photos the viewer chose to see this session. Swift: `Set<Post.ID>`. */
  revealedPostIds: string[];
  codexSort: CodexSort;
  careReports: CareReport[];
  /** Maintenance requests on the map: other students' and the user's own, oldest first. */
  siteReports: SiteReport[];
  /** Nature and restoration events on the shared campus calendar (Events tab). */
  events: CampusEvent[];
  /** Day selected on the Events calendar, `YYYY-MM-DD`. The month shown is the month of this day. */
  calendarSelectedDate: string;
  /** Day the new-event form opened on; non-null while the form is presented. Swift: `.sheet(item:)`. */
  eventComposerDate: string | null;
  /** PROTOTYPE ONLY: the date, time and weather the presenter panel shows the feed at. Native: `Date.now` + WeatherKit. */
  demoTimeline: DemoTimeline;
  /** Walks around campus that award a badge. Swift: fetched from the backend, cached on device. */
  quests: Quest[];
  badges: Badge[];
  /** The student's photos of quest spots, oldest first. One per spot. */
  questPhotos: QuestPhoto[];
  /** Badges the student has, in the order they earned them. */
  earnedBadges: EarnedBadge[];
  /** A badge shown full screen over everything, or null. */
  presentedBadge: BadgePresentation | null;
  /**
   * The weather alert covering campus, if any. While one is on, the app stops encouraging people outside.
   * Native: WeatherKit `weatherAlerts` for campus; the prototype's comes from the presenter panel.
   */
  campusAlert: CampusAlertState;
  /** The student's choices on the Settings screen. Swift: `@AppStorage`, so they stay on the device across sign-outs. */
  settings: UserSettings;
}

export type AppAction =
  | { type: 'signIn' }
  | { type: 'signOut' }
  | { type: 'setSetting'; setting: SettingToggle; isOn: boolean }
  | { type: 'selectTab'; tab: AppTab }
  | { type: 'push'; route: Route }
  | { type: 'pop' }
  | { type: 'presentCamera'; speciesId?: string; purpose?: CameraPurpose; questSpot?: QuestSpotRef }
  | { type: 'addQuestPhoto'; photo: QuestPhoto }
  | { type: 'presentBadge'; badgeId: string }
  | { type: 'dismissBadge' }
  | { type: 'postSunsetPhoto'; photo: SunsetPhoto }
  | { type: 'presentCard'; card: CardRef }
  | { type: 'showOnMap'; focus: MapFocus }
  | { type: 'clearMapFocus' }
  | { type: 'setProfileSection'; section: ProfileSection }
  | { type: 'dismissCard' }
  | { type: 'presentProfilePhoto'; photo: ProfilePhotoRef }
  | { type: 'dismissProfilePhoto' }
  | { type: 'dismissCamera' }
  | { type: 'toggleLike'; postId: string }
  | { type: 'toggleBookmark'; postId: string }
  | { type: 'revealPostPhoto'; postId: string }
  | { type: 'collect'; speciesId: string; foundAt: string; takenOn: string; photoUrls: string[] }
  | { type: 'addPhotos'; speciesId: string; foundAt: string; takenOn: string; photoUrls: string[] }
  | { type: 'revealInCodex'; route: Route }
  | { type: 'setSort'; sort: CodexSort }
  | { type: 'reportCare'; report: CareReport }
  | { type: 'reportSite'; report: SiteReport }
  | { type: 'checkSite'; reportId: string; answer: SiteCheckAnswer }
  | { type: 'setDemoTimeline'; timeline: DemoTimeline }
  | { type: 'setCampusAlert'; alert: CampusAlertState }
  | { type: 'selectCalendarDate'; date: string }
  | { type: 'presentEventComposer'; date: string }
  | { type: 'dismissEventComposer' }
  | { type: 'addEvent'; event: CampusEvent }
  | { type: 'toggleGoing'; eventId: string }
  | { type: 'deleteEvent'; eventId: string }
  | { type: 'addEventPhotos'; eventId: string; photos: EventPhoto[] };

export const emptyPaths: Record<AppTab, Route[]> = { feed: [], map: [], events: [], codex: [] };

// Events are real calendar dates, so they follow the real date, not the presenter's season slider.
const today = localIsoDate(new Date());

export const initialAppState: AppState = {
  session: 'signedOut',
  user: currentUser,
  selectedTab: 'feed',
  paths: emptyPaths,
  isCameraPresented: false,
  cameraSpeciesId: null,
  cameraPurpose: 'identify',
  cameraQuestSpot: null,
  ownSunsetPhotos: [],
  presentedCard: null,
  presentedProfilePhoto: null,
  mapFocus: null,
  capturedPhotos: [],
  profileSection: 'plants',
  animals: seedAnimals,
  animalCodex: seedAnimalCodex,
  species: seedSpecies,
  codex: seedCodex,
  posts: seedPosts,
  revealedPostIds: [],
  codexSort: 'numberAscending',
  careReports: [],
  siteReports: seedSiteReports,
  events: seedEvents(today),
  calendarSelectedDate: today,
  eventComposerDate: null,
  demoTimeline: timelineForNow(new Date()),
  quests: seedQuests,
  badges: seedBadges,
  questPhotos: seedQuestPhotos,
  earnedBadges: seedEarnedBadges,
  presentedBadge: null,
  campusAlert: { status: 'none' },
  settings: defaultSettings,
};

/** Closes the camera and forgets what it was opened for. */
const closedCamera = { isCameraPresented: false, cameraSpeciesId: null, cameraPurpose: 'identify', cameraQuestSpot: null } as const;

/** Appends new photos with ids that continue the existing sequence. */
function appendPhotos(photos: CapturedPhoto[], speciesId: string, foundAt: string, takenOn: string, urls: string[]): CapturedPhoto[] {
  return [...photos, ...urls.map((url, i) => ({ id: `photo-${photos.length + i + 1}`, speciesId, url, foundAt, takenOn }))];
}

function updatePost(posts: Post[], postId: string, update: (post: Post) => Post): Post[] {
  return posts.map((post) => (post.id === postId ? update(post) : post));
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'signIn':
      return { ...state, session: 'signedIn' };
    case 'signOut':
      // The presenter's date and alert outlive a sign-out, so a demo can show the login screen without losing its place.
      // Settings live on the device, not the account, so they stay too.
      return { ...initialAppState, demoTimeline: state.demoTimeline, campusAlert: state.campusAlert, settings: state.settings };
    case 'setSetting':
      return { ...state, settings: { ...state.settings, [action.setting]: action.isOn } };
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
    case 'showOnMap':
      // Switch to the Map tab at its root; the map view model picks up `mapFocus`.
      return { ...state, selectedTab: 'map', paths: { ...state.paths, map: [] }, mapFocus: action.focus };
    case 'clearMapFocus':
      return { ...state, mapFocus: null };
    case 'setProfileSection':
      return { ...state, profileSection: action.section };
    case 'dismissCard':
      return { ...state, presentedCard: null };
    case 'presentProfilePhoto':
      return { ...state, presentedProfilePhoto: action.photo };
    case 'dismissProfilePhoto':
      return { ...state, presentedProfilePhoto: null };
    case 'presentCamera':
      return {
        ...state,
        isCameraPresented: true,
        cameraSpeciesId: action.speciesId ?? null,
        cameraPurpose: action.questSpot ? 'quest' : (action.purpose ?? 'identify'),
        cameraQuestSpot: action.questSpot ?? null,
      };
    case 'dismissCamera':
      return { ...state, ...closedCamera };
    case 'addQuestPhoto': {
      // A new photo of a spot replaces the old one. The last spot of a quest awards its badge, shown right away.
      const questPhotos = [...state.questPhotos.filter((p) => p.spotId !== action.photo.spotId), action.photo];
      const quest = state.quests.find((q) => q.id === action.photo.questId);
      const earns = quest !== undefined && isQuestComplete(quest, questPhotos) && !state.earnedBadges.some((b) => b.badgeId === quest.badgeId);
      return {
        ...state,
        ...closedCamera,
        questPhotos,
        earnedBadges: earns ? [...state.earnedBadges, { badgeId: quest.badgeId, earnedOn: action.photo.takenOn }] : state.earnedBadges,
        presentedBadge: earns ? { badgeId: quest.badgeId, isNewlyEarned: true } : state.presentedBadge,
      };
    }
    case 'presentBadge':
      return { ...state, presentedBadge: { badgeId: action.badgeId, isNewlyEarned: false } };
    case 'dismissBadge':
      return { ...state, presentedBadge: null };
    case 'postSunsetPhoto':
      // Posted from the camera: close it and land back on the feed, where the photo joins tonight's sunset.
      return {
        ...state,
        ownSunsetPhotos: [...state.ownSunsetPhotos, action.photo],
        ...closedCamera,
      };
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
    case 'revealPostPhoto':
      return state.revealedPostIds.includes(action.postId)
        ? state
        : { ...state, revealedPostIds: [...state.revealedPostIds, action.postId] };
    case 'collect':
      return {
        ...state,
        codex: state.codex.map((entry) =>
          entry.speciesId === action.speciesId
            ? { ...entry, status: 'collected', foundAt: action.foundAt, foundOn: 'now' }
            : entry,
        ),
        capturedPhotos: appendPhotos(state.capturedPhotos, action.speciesId, action.foundAt, action.takenOn, action.photoUrls),
      };
    case 'addPhotos':
      return { ...state, capturedPhotos: appendPhotos(state.capturedPhotos, action.speciesId, action.foundAt, action.takenOn, action.photoUrls) };
    case 'revealInCodex':
      // Dismiss the camera, jump to the Codex tab and show the entry on top of its root.
      return {
        ...state,
        ...closedCamera,
        selectedTab: 'codex',
        paths: { ...state.paths, codex: [action.route] },
      };
    case 'setSort':
      return { ...state, codexSort: action.sort };
    case 'reportCare':
      return { ...state, careReports: [...state.careReports, action.report] };
    case 'reportSite':
      return { ...state, siteReports: [...state.siteReports, action.report] };
    case 'checkSite':
      return {
        ...state,
        siteReports: state.siteReports.map((r) => (r.id === action.reportId ? checkedSiteReport(r, action.answer) : r)),
      };
    case 'setDemoTimeline':
      return { ...state, demoTimeline: action.timeline };
    case 'setCampusAlert':
      return { ...state, campusAlert: action.alert };
    case 'selectCalendarDate':
      return { ...state, calendarSelectedDate: action.date };
    case 'presentEventComposer':
      return { ...state, eventComposerDate: action.date };
    case 'dismissEventComposer':
      return { ...state, eventComposerDate: null };
    case 'addEvent':
      // Close the form and show the new event's day on the calendar.
      return { ...state, events: [...state.events, action.event], eventComposerDate: null, calendarSelectedDate: action.event.date };
    case 'toggleGoing':
      return {
        ...state,
        events: state.events.map((event) =>
          event.id === action.eventId
            ? { ...event, isGoing: !event.isGoing, goingCount: event.goingCount + (event.isGoing ? -1 : 1) }
            : event,
        ),
      };
    case 'deleteEvent':
      return { ...state, events: state.events.filter((event) => event.id !== action.eventId) };
    case 'addEventPhotos':
      return {
        ...state,
        events: state.events.map((event) => (event.id === action.eventId ? { ...event, photos: [...event.photos, ...action.photos] } : event)),
      };
  }
}
