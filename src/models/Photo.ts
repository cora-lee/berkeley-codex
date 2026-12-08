import type { AssetName } from '../ui/assets';

/**
 * Where a photo comes from. Swift: `enum PhotoSource { case asset(String), remote(URL, credit: String) }`.
 * Remote photos must show their credit line (Creative Commons attribution).
 */
export type PhotoSource = { kind: 'asset'; name: AssetName } | { kind: 'remote'; url: string; credit: string };

/**
 * A photo the user took or picked of a plant. A plant can have many.
 * Swift: `struct CapturedPhoto: Identifiable { let id: String; let speciesId: String; let url: URL; let foundAt: String; let takenOn: Date }`.
 */
export interface CapturedPhoto {
  id: string;
  speciesId: string;
  /** Data URL in the prototype. Swift: a file URL in the app's photo store. */
  url: string;
  /** Where it was taken, e.g. "Memorial Glade". */
  foundAt: string;
  /** Local day it was taken, `YYYY-MM-DD`. Places it on the profile's calendar. */
  takenOn: string;
}

/** Whether a tag marks what the photo is of, or something growing around it. */
export type PhotoTagRole = 'subject' | 'nearby';

/**
 * A plant tagged in a photo, at a point given as fractions (0…1) of the displayed photo.
 * Swift: `struct PhotoTag: Identifiable { let id: String; let speciesId: String; let name: String; let role: PhotoTagRole; let point: UnitPoint }`.
 */
export interface PhotoTag {
  id: string;
  speciesId: string;
  name: string;
  role: PhotoTagRole;
  x: number;
  y: number;
}

/**
 * EXPLORATION: how a post photo shows it can be tapped, and which plants are in it.
 * - `nameTag`: a capsule naming the subject, always visible.
 * - `tagButton`: a tag button (with a count) that reveals every tagged plant.
 * - `fieldMarks`: a sprout button in the bottom-trailing corner reveals every tagged plant, named: a ring on the
 *   subject, dots on the plants around it. Nothing is marked until it's on. If the subject is the only tag there is
 *   no sprout button and the photo falls back to the name tag.
 */
export type PhotoTagStyle = 'nameTag' | 'tagButton' | 'fieldMarks';

/** A profile photo shown enlarged over the app. Swift: `struct ProfilePhotoRef: Hashable`. */
export interface ProfilePhotoRef {
  /** Larger photo loaded for the enlarged view. */
  url: string;
  /** The avatar's own small photo, already loaded, shown until `url` arrives. */
  placeholderUrl: string;
  /** Accessibility description, e.g. the plant's name. */
  description: string;
}
