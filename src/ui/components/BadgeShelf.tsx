import { HStack, ScrollView, Spacer, Text, VStack } from '../primitives';
import type { SpacingToken } from '../tokens';
import type { QuestTheme } from '../../models/Quest';
import { BadgeShelfItem } from './BadgeShelfItem';

/** A badge on the profile shelf. Swift: `struct BadgeShelfModel: Identifiable`. */
export interface BadgeShelfItemData {
  id: string;
  name: string;
  theme: QuestTheme;
  isEarned: boolean;
  caption: string;
}

export interface BadgeShelfProps {
  /** "Badges" */
  title: string;
  /** "1 of 5 earned" */
  countLine: string;
  /** Earned first, newest leading, then the rest. */
  items: BadgeShelfItemData[];
  /** Inset of the title and the scrolling row, so they line up with the cards above. */
  inset: SpacingToken;
  onSelect: (badgeId: string) => void;
}

/**
 * The profile's badges: a title, then every quest badge in a sideways-scrolling row.
 * Swift: `VStack(alignment: .leading) { HStack { Text; Spacer; Text }; ScrollView(.horizontal) { LazyHStack { … } } }`.
 */
export function BadgeShelf({ title, countLine, items, inset, onSelect }: BadgeShelfProps) {
  return (
    <VStack alignment="leading" spacing="m" frame={{ maxWidth: 'infinity' }}>
      <HStack alignment="lastTextBaseline" padding={{ horizontal: inset }} frame={{ maxWidth: 'infinity' }}>
        <Text style="title3">{title}</Text>
        <Spacer />
        <Text style="footnote" color="secondary">
          {countLine}
        </Text>
      </HStack>
      <ScrollView axis="horizontal">
        <HStack alignment="top" spacing="xs" padding={{ horizontal: inset }}>
          {items.map((item) => (
            <BadgeShelfItem
              key={item.id}
              name={item.name}
              theme={item.theme}
              isEarned={item.isEarned}
              caption={item.caption}
              onTap={() => onSelect(item.id)}
            />
          ))}
        </HStack>
      </ScrollView>
    </VStack>
  );
}
