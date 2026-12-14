import type { GeoCoordinate } from './CampusMap';
import type { CampusSeason } from './Seasonality';

/**
 * What a quest is about. Picks its badge's shape, colour and stitch art.
 * Swift: `enum QuestTheme: String, CaseIterable { case creek, oak, rain, pollinator, dusk }`.
 */
export type QuestTheme = 'creek' | 'oak' | 'rain' | 'pollinator' | 'dusk';

/**
 * One place on campus a quest sends you to, with what to photograph there.
 * Swift: `struct QuestSpot: Identifiable, Hashable`.
 */
export interface QuestSpot {
  id: string;
  questId: string;
  /** 1-based order along the quest's route. */
  number: number;
  /** e.g. "West Circle footbridge" */
  name: string;
  /** What to photograph, e.g. "Stand on the footbridge and photograph the water below." */
  prompt: string;
  /** The campus area, e.g. "Strawberry Creek". */
  place: string;
  coordinate: GeoCoordinate;
}

/**
 * A walk around campus: photograph every spot to earn its badge.
 * Swift: `struct Quest: Identifiable, Hashable`.
 */
export interface Quest {
  id: string;
  /** e.g. "Follow Strawberry Creek" */
  title: string;
  /** Fits under a story circle, e.g. "Strawberry Creek". */
  shortTitle: string;
  summary: string;
  theme: QuestTheme;
  /** Campus seasons it runs in; empty means all year. */
  seasons: CampusSeason[];
  badgeId: string;
  spots: QuestSpot[];
}

/**
 * The prize for finishing a quest, shown as an embroidered patch.
 * Swift: `struct Badge: Identifiable, Hashable`.
 */
export interface Badge {
  id: string;
  /** e.g. "Creek Keeper" */
  name: string;
  /** What earning it says about you, e.g. "Walked Strawberry Creek from the grove to the glade." */
  citation: string;
  theme: QuestTheme;
}

/**
 * The student's photo of a quest spot. One per spot; a new one replaces the old.
 * Swift: `struct QuestPhoto: Identifiable`.
 */
export interface QuestPhoto {
  id: string;
  questId: string;
  spotId: string;
  /** Data URL or bundled photo in the prototype. Swift: a file URL in the app's photo store. */
  url: string;
  /** Local day it was taken, `YYYY-MM-DD`. */
  takenOn: string;
}

/** A badge the student has. Swift: `struct EarnedBadge: Hashable { let badgeId: String; let earnedOn: Date }`. */
export interface EarnedBadge {
  badgeId: string;
  /** Local day the last spot was photographed, `YYYY-MM-DD`. */
  earnedOn: string;
}

/** Which spot the camera was opened for. Swift: `struct QuestSpotRef: Hashable`. */
export interface QuestSpotRef {
  questId: string;
  spotId: string;
}

/**
 * A badge shown full screen: just earned (with the celebration), or tapped on the profile.
 * Swift: `struct BadgePresentation: Hashable`, driving an overlay.
 */
export interface BadgePresentation {
  badgeId: string;
  isNewlyEarned: boolean;
}
