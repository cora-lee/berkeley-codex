/** Swift: `enum AppTab: Hashable { case feed, map, codex }` */
export type AppTab = 'feed' | 'map' | 'codex';

/** Swift: `enum Route: Hashable { case plantDetail(speciesId: String), animalDetail(animalId: String) }` — pushed onto a NavigationStack. */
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

export type Route = PlantDetailRoute | AnimalDetailRoute;
