import type { PhotoSource } from './Photo';

export interface Post {
  id: string;
  /** The species "account" the post is filed under, e.g. "coast_live_oak". */
  speciesHandle: string;
  speciesId: string;
  location: string;
  photo: PhotoSource;
  authorHandle: string;
  caption?: string;
  postedAgo: string;
  likeCount: number;
  collectedByCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
}
