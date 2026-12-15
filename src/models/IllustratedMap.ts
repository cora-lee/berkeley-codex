// EXPLORATION (quests on the map): the hand-painted campus map from Figma "MAP VIEW".

/**
 * A point on the illustrated map, in the art's own pixels: `x` grows right, `y` grows down.
 * Swift: `struct ArtPoint: Hashable { var x: Double; var y: Double }`.
 */
export interface ArtPoint {
  x: number;
  y: number;
}

/**
 * Which part of the art fills the map view.
 * Swift: `struct ArtCamera: Hashable { var center: ArtPoint; var zoom: Double }`.
 */
export interface ArtCamera {
  center: ArtPoint;
  /** Screen points per art pixel. */
  zoom: number;
}

/** A map view's size in points. Swift: `CGSize`. */
export interface ViewportSize {
  width: number;
  height: number;
}

/** Room kept clear at each edge of the map when framing (a floating card, the header). Swift: `EdgeInsets`. */
export interface ViewportInsets {
  top: number;
  bottom: number;
  leading: number;
  trailing: number;
}

/** A circle of ground on the art, e.g. a clearing in the fog. Swift: `struct ArtCircle: Hashable`. */
export interface ArtCircle {
  center: ArtPoint;
  /** In art pixels. */
  radius: number;
}

/**
 * Where a quest spot stands for the student: photographed, the next one along the route, or still ahead.
 * Swift: `enum QuestPinState { case done, next, ahead }`.
 */
export type QuestPinState = 'done' | 'next' | 'ahead';
