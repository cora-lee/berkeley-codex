import { HStack, Text, VStack } from '../primitives';
import { Chip } from './Chip';

export interface SightingRowProps {
  place: string;
  /** "Photo taken 5m ago · @glade_walker" or "Pinned by @mossbot". */
  detail: string;
  /** e.g. "Latest". */
  badge: string | null;
  isSelected: boolean;
  onTap: () => void;
}

/** One place on the profile map, as a list row; tapping it flies the map there. Swift: a `Button` row in a `LazyVStack`. */
export function SightingRow({ place, detail, badge, isSelected, onTap }: SightingRowProps) {
  return (
    <HStack
      spacing="m"
      padding={{ horizontal: 'l', vertical: 's' }}
      frame={{ maxWidth: 'infinity' }}
      background={isSelected ? 'secondaryBackground' : undefined}
      onTap={onTap}
      accessibilityLabel={`${place}, ${detail}`}
    >
      <VStack alignment="leading" spacing="none" frame={{ maxWidth: 'infinity' }}>
        <Text style="subheadline" weight="semibold" lineLimit={1}>
          {place}
        </Text>
        <Text style="footnote" color="secondary" lineLimit={1}>
          {detail}
        </Text>
      </VStack>
      {badge && <Chip title={badge} variant="filled" size="mini" />}
    </HStack>
  );
}
