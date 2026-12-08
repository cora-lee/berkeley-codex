import { Divider, Text, VStack } from '../primitives';
import { OutNowTileRow, type OutNowTileData } from './OutNowTileRow';

export interface TodayOpenHeaderProps {
  /** e.g. "54° and drizzling". */
  conditions: string;
  headline: string;
  items: OutNowTileData[];
  onSelect: (targetId: string) => void;
}

/**
 * EXPLORATION (today card, no card): the header sits straight on the feed like a magazine dek: small caps
 * conditions, a big headline, tiles running edge to edge, then a divider into the posts. Lightest option.
 * Placed full width; it insets its own content. Swift: a plain `VStack` section header above the posts.
 */
export function TodayOpenHeader({ conditions, headline, items, onSelect }: TodayOpenHeaderProps) {
  return (
    <VStack alignment="leading" spacing="m" frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="xxs" padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
        <Text style="caption2" weight="semibold" color="accent" textCase="uppercase">
          {`Today · ${conditions}`}
        </Text>
        <Text style="title">{headline}</Text>
      </VStack>
      <OutNowTileRow items={items} inset="l" onSelect={onSelect} />
      <VStack padding={{ top: 'xs' }} frame={{ maxWidth: 'infinity' }}>
        <Divider />
      </VStack>
    </VStack>
  );
}
