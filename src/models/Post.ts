import type { AssetName } from '../ui/assets';

export interface Post {
  id: string;
  /** The species "account" the post is filed under, e.g. "coast_live_oak". */
  speciesHandle: string;
  speciesId: string;
  location: string;
  photo: AssetName;
  authorHandle: string;
  caption?: string;
  postedAgo: string;
  likeCount: number;
  collectedByCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
}
