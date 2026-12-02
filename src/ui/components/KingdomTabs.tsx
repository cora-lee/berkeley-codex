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
 * Figma: "CODEX · TABS" — Plants / Animals with a sliding underline, sort on the right.
 * Swift: an `HStack` of buttons with `.matchedGeometryEffect` on the indicator.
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
            accessibilityLabel={`${tab.title}, ${tab.count} collected`}
          >
            <Text style="subheadline" weight="semibold" color={isSelected ? 'primary' : 'tertiary'}>
              {tab.title} {tab.count}
            </Text>
            <VStack frame={{ maxWidth: 'infinity', height: 'tabIndicatorHeight' }}>
              {isSelected && (
                <VStack
                  layoutId="kingdom-tab-indicator"
                  transition={spring('snappy')}
                  frame={{ maxWidth: 'infinity', height: 'tabIndicatorHeight' }}
                  background="primary"
                />
              )}
            </VStack>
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
