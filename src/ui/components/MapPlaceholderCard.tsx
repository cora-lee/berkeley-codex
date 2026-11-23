import { Image, Text, VStack, ZStack } from '../primitives';
import { RaisedSurface } from './RaisedSurface';

/** Stand-in for the campus map. NATIVE: MapKit `Map` with plant pins — see NATIVE_TODO.md. */
export function MapPlaceholderCard() {
  return (
    <RaisedSurface cornerRadius="xl" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
      <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <Image name="unknownTexture" resizable contentMode="fill" opacity={0.6} />
        <VStack spacing="s" padding="xxl">
          <Text style="title3" tracking="title">
            CAMPUS MAP
          </Text>
          <Text style="caption" color="secondary" multilineTextAlignment="center">
            Not in this pass — built natively with MapKit.
          </Text>
        </VStack>
      </ZStack>
    </RaisedSurface>
  );
}
