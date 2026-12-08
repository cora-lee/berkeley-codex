import { HStack, ScrollView, Text, VStack } from '../primitives';
import type { ProfileSection } from '../../models/CodexEntry';
import { spring } from '../motion';

export interface ProfileSectionTab {
  section: ProfileSection;
  title: string;
  count: number;
  /** Read out after the count, e.g. "collected" or "requests". */
  countNoun: string;
}

export interface ProfileSectionTabsProps {
  tabs: ProfileSectionTab[];
  selected: ProfileSection;
  onSelect: (section: ProfileSection) => void;
}

/**
 * Figma: "CODEX · TABS" — Plants / Animals / Maintenance / Events with an underline under the selected one.
 * Too wide for a phone, so the row scrolls sideways edge to edge, like the App Store's category tabs.
 * Swift: `ScrollView(.horizontal) { HStack { ForEach … } }`; the underline uses `.scaleEffect(x:)` with `.animation(.spring)`.
 */
export function ProfileSectionTabs({ tabs, selected, onSelect }: ProfileSectionTabsProps) {
  return (
    <ScrollView axis="horizontal">
      <HStack alignment="top" spacing="xl" padding={{ horizontal: 'xxl' }}>
        {tabs.map((tab) => {
          const isSelected = tab.section === selected;
          return (
            <VStack
              key={tab.section}
              spacing="xs"
              onTap={() => onSelect(tab.section)}
              whileTap={{ scale: 0.96 }}
              accessibilityLabel={`${tab.title}, ${tab.count} ${tab.countNoun}`}
            >
              <Text style="subheadline" weight="semibold" color={isSelected ? 'primary' : 'tertiary'} lineLimit={1}>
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
      </HStack>
    </ScrollView>
  );
}
