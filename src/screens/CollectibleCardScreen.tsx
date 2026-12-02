import { VStack } from '../ui/primitives';
import { CardCover } from '../ui/navigation/CardCover';
import { CollectibleCardView } from '../ui/components/CollectibleCardView';
import { PillButton } from '../ui/components/PillButton';
import { useCollectibleCardViewModel } from '../viewmodels/useCollectibleCardViewModel';

/** A tapped codex entry, shown as its collection card. Tap outside to put it back. */
export function CollectibleCardScreen() {
  const { state, actions } = useCollectibleCardViewModel();
  return (
    <CardCover isPresented={state.isPresented} onDismiss={actions.dismiss}>
      {state.card && (
        <VStack spacing="xl">
          <CollectibleCardView card={state.card} />
          {/* NATIVE: light haptic when the card lands — see NATIVE_TODO.md */}
          {state.canViewProfile && <PillButton title="View profile" variant="secondary" onTap={actions.viewEntry} />}
        </VStack>
      )}
    </CardCover>
  );
}
