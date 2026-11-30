import { ZStack } from '../primitives';

/**
 * The user's position on the map. Figma: "You" + "You / radius".
 * NATIVE: `UserAnnotation()` in MapKit draws this — see NATIVE_TODO.md.
 */
export function UserLocationDot() {
  return (
    <ZStack frame={{ width: 'userHalo', height: 'userHalo' }} allowsHitTesting={false} accessibilityLabel="Your location">
      <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="userLocation" cornerRadius="full" opacity={0.18} />
      <ZStack
        frame={{ width: 'userDot', height: 'userDot' }}
        background="userLocation"
        cornerRadius="full"
        stroke={{ color: 'background', width: 'emphasis' }}
      />
    </ZStack>
  );
}
