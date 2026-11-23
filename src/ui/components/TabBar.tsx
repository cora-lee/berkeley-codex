import { useId } from 'react';
import { HStack, Image, VStack, ZStack } from '../primitives';
import type { AppTab } from '../../models/Navigation';
import type { AssetName } from '../assets';
import { spring } from '../motion';
import { RaisedSurface } from './RaisedSurface';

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
 * Floating capsule tab bar with a sliding selection pill.
 * Swift: custom `TabView` chrome; the pill is a `matchedGeometryEffect`.
 */
export function TabBar({ tabs = ['feed', 'map', 'codex'], selection, onSelect }: TabBarProps) {
  const pillId = useId();
  return (
    <RaisedSurface cornerRadius="full" padding="xxs" frame={{ maxWidth: 'infinity' }}>
      <HStack spacing="xxs" frame={{ maxWidth: 'infinity' }}>
        {tabs.map((tab) => {
          const isSelected = tab === selection;
          return (
            <ZStack
              key={tab}
              frame={{ maxWidth: 'infinity' }}
              onTap={() => onSelect(tab)}
              accessibilityLabel={tabLabels[tab]}
            >
              {isSelected && (
                <VStack
                  layoutId={pillId}
                  transition={spring('smooth')}
                  frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
                  background="accent"
                  cornerRadius="full"
                />
              )}
              <VStack padding={{ vertical: 'm' }} frame={{ maxWidth: 'infinity' }}>
                <Image name={tabIcons[tab]} foreground={isSelected ? 'onAccent' : 'primary'} />
              </VStack>
            </ZStack>
          );
        })}
      </HStack>
    </RaisedSurface>
  );
}
