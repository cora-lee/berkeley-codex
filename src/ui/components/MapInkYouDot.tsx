import { ZStack } from '../primitives';

/**
 * EXPLORATION: your position in the Figma map's style ("map / you"): a solid ink dot ringed in paper with a soft
 * mist halo, so it reads as the one filled thing among the outlined spots.
 * NATIVE: `UserAnnotation()` with a custom view — see NATIVE_TODO.md.
 */
export function MapInkYouDot() {
  return (
    <ZStack frame={{ width: 'userHalo', height: 'userHalo' }} allowsHitTesting={false} accessibilityLabel="Your location">
      <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="ink" cornerRadius="full" opacity={0.16} />
      <ZStack frame={{ width: 'userDot', height: 'userDot' }} background="ink" cornerRadius="full" stroke={{ color: 'paper', width: 'emphasis' }} shadow="low" />
    </ZStack>
  );
}
