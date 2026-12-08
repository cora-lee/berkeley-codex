import type { ContentNotice } from './ContentNotice';

/**
 * One photo on a profile's grid, as a post: who took it, where and when.
 * Swift: `struct GridPost: Identifiable { let id: String; let photoURL: URL; … }`.
 */
export interface GridPost {
  id: string;
  /** Full-width size, larger than the grid tile. */
  photoUrl: string;
  /** Attribution line, e.g. "© Alan Siegel · CC BY-NC · iNaturalist". Must stay visible on remote photos. */
  credit: string;
  /** Who took it: an observer's name, a photographer, or "You". */
  author: string;
  /** Where it was taken, or null when the source doesn't say. */
  place: string | null;
  /** ISO day "2026-11-24", or month "2024-10" when that's all the source records. Null when unknown. */
  takenOn: string | null;
  contentNotice: ContentNotice;
}
