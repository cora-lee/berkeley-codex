import type { PhotoSource, PhotoTag } from './Photo';
import type { Kingdom } from './Animal';
import type { ContentNotice } from './ContentNotice';

/** A plant or animal post. Swift: `struct Post: Identifiable`. */
export interface Post {
  id: string;
  /** Whether the post is filed under a plant or an animal. */
  kingdom: Kingdom;
  /** The plant or animal "account" the post is filed under, e.g. "coast_live_oak", "western_gray_squirrel". */
  subjectHandle: string;
  /** The species or animal id. */
  subjectId: string;
  location: string;
  photo: PhotoSource;
  /** Covers the photo until the viewer taps Show photo. `'none'` for almost every post. */
  contentNotice: ContentNotice;
  /** Plants tagged in the photo. Empty when nobody has placed tags yet, and always for animal posts. */
  tags: PhotoTag[];
  authorHandle: string;
  caption?: string;
  /** Day the photo was taken, ISO "2026-11-24". Drives the seasonal line. Swift: `Date`. */
  observedOn: string;
  postedAgo: string;
  likeCount: number;
  collectedByCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
}
