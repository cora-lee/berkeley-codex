/** Why the on-device check rejected a photo. Swift: `enum PhotoQualityIssue: String { case tooDark, tooBright, blurry }` */
export type PhotoQualityIssue = 'tooDark' | 'tooBright' | 'blurry';

/** What the on-device checks found in one photo. Swift: `struct PhotoAnalysis`. */
export interface PhotoAnalysis {
  /** Set when the photo is too poor to keep. Such photos are never saved. */
  issue: PhotoQualityIssue | null;
}

/**
 * A photo just taken or picked. The quality check decides whether it is kept; the student can approve or change that.
 * Swift: `struct PendingPhoto: Identifiable { let id: String; let url: URL; let analysis: PhotoAnalysis; var isKept: Bool }`.
 */
export interface PendingPhoto {
  id: string;
  /** Data URL in the prototype. Swift: a `UIImage` or a file URL. */
  url: string;
  analysis: PhotoAnalysis;
  /** Starts as the quality check's call (kept unless it found an issue); the student can flip it in Edit. */
  isKept: boolean;
}

/** Swift: `enum PhotoReviewStep { case suggested, editing }` */
export type PhotoReviewStep = 'suggested' | 'editing';

/** Swift: `enum PhotoReviewTone { case good, poor }` */
export type PhotoReviewTone = 'good' | 'poor';
