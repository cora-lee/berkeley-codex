/** Swift: `enum AppTab: Hashable { case feed, map, events, codex }` */
export type AppTab = 'feed' | 'map' | 'events' | 'codex';

/**
 * Swift: `enum Route: Hashable { case plantDetail(speciesId: String), animalDetail(animalId: String), eventDetail(eventId: String), sunsetDetail, photoPost(PostProfile, photoId: String), questDetail(questId: String), settings }`
 * — pushed onto a NavigationStack.
 */
export interface PlantDetailRoute {
  id: string;
  kind: 'plantDetail';
  speciesId: string;
}

export interface AnimalDetailRoute {
  id: string;
  kind: 'animalDetail';
  animalId: string;
}

export interface EventDetailRoute {
  id: string;
  kind: 'eventDetail';
  eventId: string;
}

/** The `sunset` account's profile. There is one sunset, so it carries no id of its own. */
export interface SunsetDetailRoute {
  id: string;
  kind: 'sunsetDetail';
}

/**
 * Whose photo grid a post was opened from.
 * Swift: `enum PostProfile: Hashable { case plant(speciesId: String), animal(animalId: String), sunset }`.
 */
export type PostProfile = { kind: 'plant'; speciesId: string } | { kind: 'animal'; animalId: string } | { kind: 'sunset' };

/** One photo from a profile's grid, opened as a post. */
export interface PhotoPostRoute {
  id: string;
  kind: 'photoPost';
  profile: PostProfile;
  photoId: string;
}

/** A quest's page: its badge, progress and spots. */
export interface QuestDetailRoute {
  id: string;
  kind: 'questDetail';
  questId: string;
}

/** The student's settings, pushed from their profile. */
export interface SettingsRoute {
  id: string;
  kind: 'settings';
}

export type Route = PlantDetailRoute | AnimalDetailRoute | EventDetailRoute | SunsetDetailRoute | PhotoPostRoute | QuestDetailRoute | SettingsRoute;
