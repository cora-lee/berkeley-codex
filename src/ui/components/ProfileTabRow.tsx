import { HStack, Image, VStack } from '../primitives';
import { spring } from '../motion';

/** Swift: `enum ProfileTab { case photos, calendar, map }` */
export type ProfileTab = 'photos' | 'calendar' | 'map';

export interface ProfileTabRowProps {
  selected: ProfileTab;
  /** False when no photo has a date: there is nothing to put on the calendar. */
  showsCalendarTab: boolean;
  /** False when nobody has pinned it yet. With only the grid left, its icon sits alone with no underline. */
  showsMapTab: boolean;
  onSelect: (tab: ProfileTab) => void;
}

const TABS: { tab: ProfileTab; icon: 'iconGrid' | 'iconCalendar' | 'iconMap'; label: string }[] = [
  { tab: 'photos', icon: 'iconGrid', label: 'Photos' },
  { tab: 'calendar', icon: 'iconCalendar', label: 'Photos by month' },
  { tab: 'map', icon: 'iconMap', label: 'Where it has been seen' },
];

/**
 * The icon tabs above a profile's content (grid, calendar, map), like Instagram's grid / reels / tagged row: equal-width slots,
 * an underline under the selected one. Swift: an `HStack` of buttons; the underline springs with `.scaleEffect(x:)`.
 */
export function ProfileTabRow({ selected, showsCalendarTab, showsMapTab, onSelect }: ProfileTabRowProps) {
  const tabs = TABS.filter((t) => (t.tab === 'calendar' ? showsCalendarTab : t.tab === 'map' ? showsMapTab : true));
  const hasChoice = tabs.length > 1;
  return (
    <HStack spacing="none" frame={{ maxWidth: 'infinity' }}>
      {tabs.map(({ tab, icon, label }) => {
        const isSelected = tab === selected;
        return (
          <VStack key={tab} spacing="none" frame={{ maxWidth: 'infinity' }} onTap={() => onSelect(tab)} accessibilityLabel={label}>
            <VStack padding={{ vertical: 's' }}>
              <Image name={icon} foreground={isSelected ? 'primary' : 'tertiary'} />
            </VStack>
            {hasChoice && (
              <VStack
                frame={{ maxWidth: 'infinity', height: 'tabIndicatorHeight' }}
                background="primary"
                initial={false}
                animate={{ scaleX: isSelected ? 1 : 0, opacity: isSelected ? 1 : 0 }}
                transition={spring('smooth')}
              />
            )}
          </VStack>
        );
      })}
    </HStack>
  );
}
