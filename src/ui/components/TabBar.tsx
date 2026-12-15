import { HStack, Image, VStack, ZStack } from '../primitives';
import { spring } from '../motion';
import type { AppTab } from '../../models/Navigation';
import type { AssetName } from '../assets';

const tabIcons: Record<AppTab, AssetName> = {
  feed: 'iconFeed',
  map: 'iconMap',
  events: 'iconCalendar',
  codex: 'iconProfile',
};

const tabLabels: Record<AppTab, string> = {
  feed: 'Feed',
  map: 'Map',
  events: 'Events',
  codex: 'My Fawns',
};

export interface TabBarProps {
  tabs?: AppTab[];
  selection: AppTab;
  onSelect: (tab: AppTab) => void;
}

/**
 * Figma "Tab bar": a small drawn ink capsule floating over the content. The selected tab is a filled ink pill that
 * slides between tabs. Swift: custom tab bar overlay; the pill uses `matchedGeometryEffect`.
 */
export function TabBar({ tabs = ['feed', 'map', 'events', 'codex'], selection, onSelect }: TabBarProps) {
  return (
    <HStack spacing="xxs" padding="xxs" background="background" drawn cornerRadius="full" stroke={{ color: 'primary', width: 'regular' }}>
      {tabs.map((tab) => {
        const isSelected = tab === selection;
        return (
          <ZStack
            key={tab}
            frame={{ width: 'tabItemWidth', height: 'tabItemHeight' }}
            onTap={() => onSelect(tab)}
            accessibilityLabel={tabLabels[tab]}
          >
            {isSelected && (
              <VStack
                frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
                background="accent"
                drawn
                cornerRadius="full"
                layoutId="tabSelection"
                transition={spring('snappy')}
              />
            )}
            <VStack whileTap={{ scale: 0.84 }} transition={spring('bouncy')}>
              <Image name={tabIcons[tab]} width="iconMedium" height="iconMedium" foreground={isSelected ? 'onAccent' : 'primary'} />
            </VStack>
          </ZStack>
        );
      })}
    </HStack>
  );
}
