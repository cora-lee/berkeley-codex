import { useAppStore } from './AppStore';
import { makeQuestDetailRoute } from './useRootViewModel';
import { earnedBadge, formatEarnedOn, questForBadge } from '../logic/quests';

/**
 * A badge shown full screen: the award right after the last spot, or a badge tapped on the profile.
 * Swift: `@Observable final class BadgeViewModel`, driving an overlay.
 */
export function useBadgeViewModel() {
  const { state, dispatch } = useAppStore();
  const presented = state.presentedBadge;
  const badge = presented ? (state.badges.find((b) => b.id === presented.badgeId) ?? null) : null;
  const quest = badge ? questForBadge(badge.id, state.quests) : null;
  const earned = badge ? earnedBadge(badge.id, state.earnedBadges) : null;
  const isNew = presented?.isNewlyEarned ?? false;

  return {
    state: {
      isPresented: badge !== null,
      badge,
      celebrates: isNew,
      eyebrow: isNew ? 'Badge earned' : 'Your badge',
      footnote: [quest?.title, earned ? formatEarnedOn(earned.earnedOn) : null].filter(Boolean).join(' · '),
      /** Just earned: go and see it with the others. From the profile: back to the quest it came from. */
      actionTitle: isNew ? 'See your badges' : 'View quest',
    },
    actions: {
      dismiss: () => dispatch({ type: 'dismissBadge' }),
      primary: () => {
        dispatch({ type: 'dismissBadge' });
        if (isNew) {
          if (state.selectedTab !== 'codex') dispatch({ type: 'selectTab', tab: 'codex' });
          return;
        }
        if (quest) dispatch({ type: 'push', route: makeQuestDetailRoute(quest.id) });
      },
    },
  };
}
