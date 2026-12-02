import { HStack, Spacer, Text, VStack } from '../primitives';
import type { Kingdom } from '../../models/Animal';
import { spring } from '../motion';

export interface KingdomTab {
  kingdom: Kingdom;
  title: string;
  count: number;
}

export interface KingdomTabsProps {
  tabs: KingdomTab[];
  selected: Kingdom;
  onSelect: (kingdom: Kingdom) => void;
  sortTitle: string;
  onSort: () => void;
}

/**
 * Figma: "CODEX · TABS" — Plants / Animals with an underline under the selected one, sort on the right.
 * Swift: an `HStack` of buttons; the underline uses `.scaleEffect(x:)` with `.animation(.spring)`.
 */
export function KingdomTabs({ tabs, selected, onSelect, sortTitle, onSort }: KingdomTabsProps) {
  return (
    <HStack alignment="top" spacing="xl" frame={{ maxWidth: 'infinity' }}>
      {tabs.map((tab) => {
        const isSelected = tab.kingdom === selected;
        return (
          <VStack
            key={tab.kingdom}
            spacing="xs"
            onTap={() => onSelect(tab.kingdom)}
            whileTap={{ scale: 0.96 }}
            accessibilityLabel={`${tab.title}, ${tab.count} collected`}
          >
            <Text style="subheadline" weight="semibold" color={isSelected ? 'primary' : 'tertiary'}>
              {tab.title} {tab.count}
            </Text>
            {/* Each tab owns its underline and grows it in place. A shared layoutId flew in from 0,0 when the tab was off screen. */}
            <VStack
              frame={{ maxWidth: 'infinity', height: 'tabIndicatorHeight' }}
              background="primary"
              initial={false}
              animate={{ scaleX: isSelected ? 1 : 0, opacity: isSelected ? 1 : 0 }}
              transition={spring('smooth')}
            />
          </VStack>
        );
      })}
      <Spacer />
      <Text style="subheadline" color="secondary" onTap={onSort} accessibilityLabel={`Change sort, currently ${sortTitle}`}>
        {sortTitle}
      </Text>
    </HStack>
  );
}
