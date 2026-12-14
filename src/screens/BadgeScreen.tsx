import { VStack } from '../ui/primitives';
import { CardCover } from '../ui/navigation/CardCover';
import { BadgeAwardView } from '../ui/components/BadgeAwardView';
import { PillButton } from '../ui/components/PillButton';
import { useBadgeViewModel } from '../viewmodels/useBadgeViewModel';

/** A badge held up over the app: the award after a quest's last spot, or one tapped on the profile. Tap outside to put it away. */
export function BadgeScreen() {
  const { state, actions } = useBadgeViewModel();
  return (
    <CardCover isPresented={state.isPresented} onDismiss={actions.dismiss} entrance="zoom">
      {state.badge && (
        <VStack spacing="xxl">
          {/* NATIVE: `.sensoryFeedback(.success)` when a badge is awarded — see NATIVE_TODO.md */}
          <BadgeAwardView
            theme={state.badge.theme}
            eyebrow={state.eyebrow}
            name={state.badge.name}
            citation={state.badge.citation}
            footnote={state.footnote}
            celebrates={state.celebrates}
          />
          <PillButton title={state.actionTitle} variant="secondary" onTap={actions.primary} />
        </VStack>
      )}
    </CardCover>
  );
}
