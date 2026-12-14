// Pure quest rules: progress, what's on offer this season, and the words around them.
// Swift: a `QuestBook` struct of static functions over `[Quest]` and `[QuestPhoto]`.

import type { Badge, EarnedBadge, Quest, QuestPhoto, QuestSpot } from '../models/Quest';
import type { CampusSeason } from '../models/Seasonality';
import type { MapPoint } from '../models/CampusMap';
import { campusSeasonLabel, monthOf, monthShort } from './seasonality';
import { distance } from './campusMap';
import { toMapPoint } from './location';

export interface QuestProgress {
  done: number;
  total: number;
}

/** The student's photo at a spot, if they have one. */
export function spotPhoto(photos: QuestPhoto[], spotId: string): QuestPhoto | null {
  return photos.find((p) => p.spotId === spotId) ?? null;
}

export function questProgress(quest: Quest, photos: QuestPhoto[]): QuestProgress {
  return { done: quest.spots.filter((spot) => spotPhoto(photos, spot.id) !== null).length, total: quest.spots.length };
}

export function isQuestComplete(quest: Quest, photos: QuestPhoto[]): boolean {
  const { done, total } = questProgress(quest, photos);
  return total > 0 && done === total;
}

/** Runs all year, or in this campus season. */
export function isQuestInSeason(quest: Quest, season: CampusSeason): boolean {
  return quest.seasons.length === 0 || quest.seasons.includes(season);
}

/**
 * Quests to offer now, in the order the stories row shows them: ones under way first (closest to done leading),
 * then new ones. Finished quests drop out; their badges live on the profile.
 */
export function offeredQuests(quests: Quest[], photos: QuestPhoto[], season: CampusSeason): Quest[] {
  const ratio = (quest: Quest) => {
    const { done, total } = questProgress(quest, photos);
    return total === 0 ? 0 : done / total;
  };
  return quests
    .filter((quest) => isQuestInSeason(quest, season) && !isQuestComplete(quest, photos))
    .map((quest, index) => ({ quest, index, ratio: ratio(quest) }))
    .sort((a, b) => b.ratio - a.ratio || a.index - b.index)
    .map(({ quest }) => quest);
}

/** The closest spot still without a photo, or null once every spot has one. */
export function nextSpot(quest: Quest, photos: QuestPhoto[], from: MapPoint): QuestSpot | null {
  return quest.spots
    .filter((spot) => spotPhoto(photos, spot.id) === null)
    .reduce<QuestSpot | null>(
      (best, spot) => (best === null || distance(toMapPoint(spot.coordinate), from) < distance(toMapPoint(best.coordinate), from) ? spot : best),
      null,
    );
}

export function findSpot(quests: Quest[], spotId: string): { quest: Quest; spot: QuestSpot } | null {
  for (const quest of quests) {
    const spot = quest.spots.find((s) => s.id === spotId);
    if (spot) return { quest, spot };
  }
  return null;
}

export function badgeFor(quest: Quest, badges: Badge[]): Badge | null {
  return badges.find((b) => b.id === quest.badgeId) ?? null;
}

export function questForBadge(badgeId: string, quests: Quest[]): Quest | null {
  return quests.find((q) => q.badgeId === badgeId) ?? null;
}

export function earnedBadge(badgeId: string, earned: EarnedBadge[]): EarnedBadge | null {
  return earned.find((b) => b.badgeId === badgeId) ?? null;
}

/** A badge on the profile shelf, before it's drawn. */
export interface BadgeShelfEntry {
  badge: Badge;
  quest: Quest | null;
  earned: EarnedBadge | null;
  progress: QuestProgress;
}

/** Every badge for the profile: earned ones first (newest leading), then the closest to earned. */
export function badgeShelf(badges: Badge[], quests: Quest[], photos: QuestPhoto[], earned: EarnedBadge[]): BadgeShelfEntry[] {
  return badges
    .map((badge, index) => {
      const quest = questForBadge(badge.id, quests);
      return { badge, quest, earned: earnedBadge(badge.id, earned), progress: quest ? questProgress(quest, photos) : { done: 0, total: 0 }, index };
    })
    .sort((a, b) => {
      if (a.earned && b.earned) return b.earned.earnedOn.localeCompare(a.earned.earnedOn);
      if (a.earned || b.earned) return a.earned ? -1 : 1;
      return b.progress.done / Math.max(b.progress.total, 1) - a.progress.done / Math.max(a.progress.total, 1) || a.index - b.index;
    })
    .map(({ badge, quest, earned: e, progress }) => ({ badge, quest, earned: e, progress }));
}

/** Under a badge on the shelf: "Oct 2026" once earned, else "2 of 4" or "Not started". */
export function formatShelfCaption(entry: BadgeShelfEntry): string {
  if (entry.earned) return `${monthShort(monthOf(entry.earned.earnedOn))} ${entry.earned.earnedOn.slice(0, 4)}`;
  return entry.progress.done === 0 ? 'Not started' : `${entry.progress.done} of ${entry.progress.total}`;
}

/** "2 of 4 spots" */
export function formatProgress({ done, total }: QuestProgress): string {
  return `${done} of ${total} ${total === 1 ? 'spot' : 'spots'}`;
}

/** At the end of a quest page, under the little scene: what's left before the badge, or that it's yours. */
export function formatTrailEnd({ done, total }: QuestProgress, badgeName: string, isEarned: boolean): string {
  if (isEarned) return `All ${total} spots found. The ${badgeName} badge is yours.`;
  if (done === 0) return `Photograph all ${total} spots to earn the ${badgeName} badge.`;
  const left = total - done;
  return `${left} more ${left === 1 ? 'spot' : 'spots'} to go for the ${badgeName} badge.`;
}

/** Under a story circle: "New quest", or "2 of 4". */
export function formatStoryCaption({ done, total }: QuestProgress): string {
  return done === 0 ? 'New quest' : `${done} of ${total}`;
}

/** "Rainy season only", "First rains and rainy season", or null for an all-year quest. */
export function formatQuestSeasons(quest: Quest): string | null {
  if (quest.seasons.length === 0) return null;
  const labels = quest.seasons.map(campusSeasonLabel);
  return labels.length === 1 ? `${labels[0]} only` : `${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]?.toLowerCase()}`;
}

/** "Oct 18, 2026" */
export function formatEarnedOn(iso: string): string {
  return `${monthShort(monthOf(iso))} ${Number(iso.slice(8, 10))}, ${iso.slice(0, 4)}`;
}
