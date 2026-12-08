import { HStack, Text, VStack } from '../primitives';
import type { EventCategory } from '../../models/CampusEvent';
import { eventTint } from '../eventTints';

export interface EventDetailHeaderProps {
  category: EventCategory;
  categoryLabel: string;
  title: string;
  /** "Hosted by Strawberry Creek Crew · Club" */
  hostLine: string;
}

/** Category, title and host at the top of an event. */
export function EventDetailHeader({ category, categoryLabel, title, hostLine }: EventDetailHeaderProps) {
  const tint = eventTint[category];
  return (
    <VStack alignment="leading" spacing="xs" frame={{ maxWidth: 'infinity' }}>
      <HStack spacing="xs">
        <VStack frame={{ width: 'seasonDot', height: 'seasonDot' }} cornerRadius="full" background={tint} />
        <Text style="caption" weight="semibold" color={tint}>
          {categoryLabel}
        </Text>
      </HStack>
      <Text style="title">{title}</Text>
      <Text style="subheadline" color="secondary">
        {hostLine}
      </Text>
    </VStack>
  );
}
