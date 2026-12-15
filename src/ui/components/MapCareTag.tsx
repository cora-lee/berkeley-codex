import { HStack, Text } from '../primitives';

export interface MapCareTagProps {
  /** The problem, e.g. "fallen branch". */
  text: string;
}

/**
 * The tag over a plant or animal pin that's waiting on a maintenance request: "! fallen branch" in the care colours,
 * so a broken or damaged plant reads from across the map.
 * Swift: an `HStack` in a `Capsule` with `.fill(.careBackground)` and `.stroke(.care)`, above the pin's ring.
 */
export function MapCareTag({ text }: MapCareTagProps) {
  return (
    <HStack
      spacing="xxxs"
      padding={{ horizontal: 'xs', vertical: 'xxxs' }}
      background="careBackground"
      cornerRadius="full"
      stroke={{ color: 'care', width: 'emphasis' }}
      allowsHitTesting={false}
    >
      <Text style="caption2" weight="bold" color="care">
        !
      </Text>
      <Text style="caption2" color="care" lineLimit={1}>
        {text}
      </Text>
    </HStack>
  );
}
