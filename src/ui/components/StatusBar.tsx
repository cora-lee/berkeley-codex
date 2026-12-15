import { HStack, Image, Spacer, Text } from '../primitives';

/**
 * NATIVE: system status bar — drawn by iOS. Rendered here only so the prototype frame reads as a phone.
 */
export function StatusBar({ time = '9:41' }: { time?: string }) {
  return (
    <HStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'l', leading: 'xxxl', trailing: 'xxl' }} allowsHitTesting={false}>
      <Text style="callout" weight="semibold">
        {time}
      </Text>
      <Spacer />
      <HStack spacing="s">
        <Text style="caption">5g</Text>
        <Image name="battery" />
      </HStack>
    </HStack>
  );
}
