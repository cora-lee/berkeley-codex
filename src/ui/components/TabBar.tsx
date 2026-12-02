import { HStack, Image, VStack } from '../primitives';
import { spring } from '../motion';
import type { AppTab } from '../../models/Navigation';
import type { AssetName } from '../assets';

const tabIcons: Record<AppTab, AssetName> = {
  feed: 'iconFeed',
  map: 'iconMap',
  codex: 'iconProfile',
};

const tabLabels: Record<AppTab, string> = {
  feed: 'Feed',
  map: 'Map',
  codex: 'My Codex',
};

export interface TabBarProps {
  tabs?: AppTab[];
  selection: AppTab;
  onSelect: (tab: AppTab) => void;
}

/**
 * Flat, full-width tab bar with a hairline on top, like Instagram. The selected icon is full strength, the rest dimmed.
 * Swift: standard `TabView` with `.toolbarBackground(.visible, for: .tabBar)`.
 */
export function TabBar({ tabs = ['feed', 'map', 'codex'], selection, onSelect }: TabBarProps) {
  return (
    <HStack frame={{ maxWidth: 'infinity' }} background="background">
      {tabs.map((tab) => {
        const isSelected = tab === selection;
        return (
          <VStack
            key={tab}
            frame={{ maxWidth: 'infinity' }}
            padding={{ vertical: 'm' }}
            onTap={() => onSelect(tab)}
            accessibilityLabel={tabLabels[tab]}
          >
            <VStack
              initial={false}
              animate={{ opacity: isSelected ? 1 : 0.45, scale: isSelected ? 1 : 0.94 }}
              whileTap={{ scale: 0.84 }}
              transition={spring('bouncy')}
            >
              <Image name={tabIcons[tab]} foreground="primary" />
            </VStack>
          </VStack>
        );
      })}
    </HStack>
  );
}
