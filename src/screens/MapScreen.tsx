import { SafeAreaInset, VStack } from '../ui/primitives';
import { ScreenHeader } from '../ui/components/ScreenHeader';
import { MapPlaceholderCard } from '../ui/components/MapPlaceholderCard';
import { useRootViewModel } from '../viewmodels/useRootViewModel';

/** Figma: "MAP VIEW" — out of scope for this pass; placeholder only. */
export function MapScreen() {
  const { actions } = useRootViewModel();
  return (
    <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <SafeAreaInset edge="top" />
      <ScreenHeader title="map" actionTitle="OPEN CAMERA +" onAction={actions.presentCamera} />
      <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ horizontal: 'xl', top: 'xxxl' }}>
        <MapPlaceholderCard />
      </VStack>
      <VStack frame={{ height: 'tabBarClearance' }} />
    </VStack>
  );
}
