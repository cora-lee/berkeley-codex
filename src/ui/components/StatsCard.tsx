import { Fragment } from 'react';
import { Divider, HStack, Text, VStack } from '../primitives';

export interface StatsCardItem {
  id: string;
  value: string;
  label: string;
}

/**
 * Figma "Stats": counts in the hand over faded mono labels, ruled apart, in a drawn card.
 * Swift: an `HStack` of `VStack`s with `Divider`s, overlaid with a `DrawnRoundedRectangle` stroke.
 */
export function StatsCard({ items }: { items: StatsCardItem[] }) {
  return (
    <HStack frame={{ maxWidth: 'infinity' }} padding={{ vertical: 'm' }} cornerRadius="m" stroke={{ color: 'separator', width: 'regular' }}>
      {items.map((item, index) => (
        <Fragment key={item.id}>
          {index > 0 && (
            <HStack frame={{ height: 'statRuleHeight' }}>
              <Divider />
            </HStack>
          )}
          <VStack spacing="xxs" frame={{ maxWidth: 'infinity' }}>
            <Text style="largeTitle">{item.value}</Text>
            <Text style="caption" color="secondary">
              {item.label}
            </Text>
          </VStack>
        </Fragment>
      ))}
    </HStack>
  );
}
