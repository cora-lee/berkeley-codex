import { useAppStore } from './AppStore';
import type { QuestTheme } from '../models/Quest';
import type { ColorToken } from '../ui/tokens';
import { badgeStyle } from '../ui/badgeStyles';
import {
  badgeFor,
  earnedBadge,
  formatEarnedOn,
  formatProgress,
  formatQuestSeasons,
  formatTrailEnd,
  questProgress,
  spotPhoto,
} from '../logic/quests';
import { distance, formatDistance } from '../logic/campusMap';
import { toMapPoint } from '../logic/location';
import { DEMO_USER_COORDINATE } from '../logic/sampleData';
import { discouragesOutings, alertBanner } from '../logic/weatherAlert';

/** One stop on the quest page. Swift: `struct QuestSpotRowModel: Identifiable`. */
export interface QuestSpotRowState {
  id: string;
  number: number;
  name: string;
  prompt: string;
  detail: string;
  photoUrl: string | null;
}

/**
 * A quest's page: the badge it awards, progress, and each spot with the camera.
 * Swift: `@Observable final class QuestDetailViewModel`.
 */
export function useQuestDetailViewModel(questId: string) {
  const { state, dispatch } = useAppStore();
  const quest = state.quests.find((q) => q.id === questId) ?? null;
  const badge = quest ? badgeFor(quest, state.badges) : null;
  const earned = badge ? earnedBadge(badge.id, state.earnedBadges) : null;
  const progress = quest ? questProgress(quest, state.questPhotos) : { done: 0, total: 0 };
  // The page doesn't track live location; distances are from where the prototype puts you. Swift: `CLLocationManager`.
  const here = toMapPoint(DEMO_USER_COORDINATE);
  // Under a warning the app stops sending people outside: quests pause like every other nudge. See weatherAlert.ts.
  const isPaused = discouragesOutings(state.campusAlert);
  const alert = alertBanner(state.campusAlert);

  const theme: QuestTheme = quest?.theme ?? 'creek';
  const tint: ColorToken = badgeStyle[theme].tint;

  const spots: QuestSpotRowState[] = (quest?.spots ?? []).map((spot) => ({
    id: spot.id,
    number: spot.number,
    name: spot.name,
    prompt: spot.prompt,
    detail: `${spot.place} · ${formatDistance(distance(toMapPoint(spot.coordinate), here))}`,
    photoUrl: spotPhoto(state.questPhotos, spot.id)?.url ?? null,
  }));

  return {
    state: {
      quest,
      theme,
      tint,
      badgeName: badge?.name ?? '',
      isEarned: earned !== null,
      badgeLine: earned ? `Earned ${formatEarnedOn(earned.earnedOn)}` : `Prize · ${badge?.name ?? ''} badge`,
      seasonLine: quest ? formatQuestSeasons(quest) : null,
      progress: progress.total === 0 ? 0 : progress.done / progress.total,
      progressLine: formatProgress(progress),
      spots,
      /** False while a warning pauses quests: no new photos, and nothing on the map to show. */
      canGoOut: !isPaused,
      /** Shown above the spots while a warning pauses quests. */
      pausedNote: isPaused && alert ? `${alert.title}. Quests are paused until it ends.` : null,
      spotsTitle: 'Spots',
      /** Under the scene at the end of the page. */
      trailEndLine: formatTrailEnd(progress, badge?.name ?? '', earned !== null),
    },
    actions: {
      back: () => dispatch({ type: 'pop' }),
      addPhoto: (spotId: string) => {
        if (!quest || isPaused) return;
        dispatch({ type: 'presentCamera', questSpot: { questId: quest.id, spotId } });
      },
      showSpot: (spotId: string) => {
        if (quest && !isPaused) dispatch({ type: 'showOnMap', focus: { kind: 'quest', questId: quest.id, spotId } });
      },
      showOnMap: () => {
        if (quest && !isPaused) dispatch({ type: 'showOnMap', focus: { kind: 'quest', questId: quest.id, spotId: null } });
      },
      viewBadge: () => {
        if (badge && earned) dispatch({ type: 'presentBadge', badgeId: badge.id });
      },
    },
  };
}
