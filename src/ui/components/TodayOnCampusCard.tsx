import { Text, VStack } from '../primitives';
import { RaisedSurface } from './RaisedSurface';
import { ConditionsLine } from './ConditionsLine';
import { OutNowTileRow, type OutNowTileData } from './OutNowTileRow';

export interface TodayOnCampusCardProps {
  season: string;
  conditions: string;
  /** One sentence tying the weather to what is out, e.g. "It's wet out, so the Pacific chorus frog or banana slug may come out." */
  headline: string;
  items: OutNowTileData[];
  onSelect: (targetId: string) => void;
}

/** EXPLORATION (feed, variant A): a card at the top of the feed with today's conditions, a headline and what is out, as codex tiles. */
export function TodayOnCampusCard({ season, conditions, headline, items, onSelect }: TodayOnCampusCardProps) {
  return (
    <RaisedSurface cornerRadius="l" padding={{ vertical: 'l' }} frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="m" frame={{ maxWidth: 'infinity' }}>
        <VStack alignment="leading" spacing="s" padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
          <ConditionsLine season={season} detail={conditions} />
          <Text style="title3">{headline}</Text>
        </VStack>
        <OutNowTileRow items={items} inset="l" onSelect={onSelect} />
      </VStack>
    </RaisedSurface>
  );
}
