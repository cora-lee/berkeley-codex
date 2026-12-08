import { Text, ZStack } from '../primitives';

/**
 * Small "!" on a plant or animal pin that has an open maintenance request.
 * Swift: an `.overlay(alignment: .topLeading)` on the pin's ring.
 */
export function MapRequestBadge() {
  return (
    <ZStack
      frame={{ width: 'mapRequestBadge', height: 'mapRequestBadge' }}
      background="careBackground"
      cornerRadius="full"
      stroke={{ color: 'care', width: 'emphasis' }}
      allowsHitTesting={false}
    >
      <Text style="caption2" weight="bold" color="care">
        !
      </Text>
    </ZStack>
  );
}
