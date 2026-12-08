import { Divider, HStack, Image, Spacer, Text, VStack } from '../primitives';
import { RaisedSurface } from './RaisedSurface';
import { ConditionsLine } from './ConditionsLine';
import { OutNowListRow, type OutNowListRowData } from './OutNowListRow';
import { spring } from '../motion';

export interface TodayListCardProps {
  season: string;
  conditions: string;
  headline: string;
  /** The top few, already trimmed by the view model. */
  rows: OutNowListRowData[];
  /** e.g. "See all 10". */
  seeAllTitle: string;
  onSelect: (targetId: string) => void;
  onSeeAll: () => void;
}

/**
 * EXPLORATION (today card, grouped list): an inset-grouped section with the top three as rows, so each one gets
 * a readable name and why-now caption instead of a truncated label. Taller per item, but nothing is cut off.
 * Swift: `Section { ForEach(rows) { OutNowListRow } ; NavigationLink("See all") } header: { … }` in an `.insetGrouped` list.
 */
export function TodayListCard({ season, conditions, headline, rows, seeAllTitle, onSelect, onSeeAll }: TodayListCardProps) {
  return (
    <RaisedSurface cornerRadius="l" padding={{ top: 'l' }} frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="none" frame={{ maxWidth: 'infinity' }}>
        <VStack alignment="leading" spacing="s" padding={{ horizontal: 'l', bottom: 's' }} frame={{ maxWidth: 'infinity' }}>
          <ConditionsLine season={season} detail={conditions} />
          <Text style="headline">{headline}</Text>
        </VStack>
        {rows.map((row) => (
          <VStack key={row.id} spacing="none" frame={{ maxWidth: 'infinity' }}>
            <VStack padding={{ leading: 'l' }} frame={{ maxWidth: 'infinity' }}>
              <Divider />
            </VStack>
            <OutNowListRow item={row} onTap={() => onSelect(row.targetId)} />
          </VStack>
        ))}
        <Divider />
        <HStack
          padding={{ horizontal: 'l', vertical: 'm' }}
          frame={{ maxWidth: 'infinity' }}
          onTap={onSeeAll}
          whileTap={{ opacity: 0.6 }}
          transition={spring('snappy')}
        >
          <Text style="subheadline" weight="semibold" color="accent">
            {seeAllTitle}
          </Text>
          <Spacer />
          <Image name="iconChevron" foreground="accent" />
        </HStack>
      </VStack>
    </RaisedSurface>
  );
}
