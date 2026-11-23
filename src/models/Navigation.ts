/** Swift: `enum AppTab: Hashable { case feed, map, codex }` */
export type AppTab = 'feed' | 'map' | 'codex';

/** Swift: `enum Route: Hashable { case plantDetail(speciesId: String) }` — pushed onto a NavigationStack. */
export interface PlantDetailRoute {
  id: string;
  kind: 'plantDetail';
  speciesId: string;
}

export type Route = PlantDetailRoute;
