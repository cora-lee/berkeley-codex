import { Text, VStack } from '../primitives';
import type { SkyCondition } from '../../models/Seasonality';
import { skyTint } from '../skyTints';
import { RaisedSurface } from './RaisedSurface';
import { OutNowTileRow, type OutNowTileData } from './OutNowTileRow';

export interface TodayTintedCardProps {
  /** e.g. "Rainy season · until February". */
  seasonEyebrow: string;
  /** e.g. "54° and drizzling". */
  conditions: string;
  sky: SkyCondition;
  headline: string;
  items: OutNowTileData[];
  onSelect: (targetId: string) => void;
}

/**
 * EXPLORATION (today card, sky wash): no outline; the card takes a wash from today's sky, so a wet day reads
 * cool and a sunny one warm before any text is read. Headline steps up to title2, weather moves under it.
 * Swift: `VStack { … }.background(sky.wash, in: .rect(cornerRadius: Radius.l))`.
 */
export function TodayTintedCard({ seasonEyebrow, conditions, sky, headline, items, onSelect }: TodayTintedCardProps) {
  return (
    <RaisedSurface cornerRadius="l" background={skyTint[sky]} padding={{ vertical: 'l' }} frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="m" frame={{ maxWidth: 'infinity' }}>
        <VStack alignment="leading" spacing="xs" padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
          <Text style="caption2" weight="semibold" color="secondary" textCase="uppercase">
            {seasonEyebrow}
          </Text>
          <Text style="title2">{headline}</Text>
          <Text style="footnote" color="secondary">
            {conditions}
          </Text>
        </VStack>
        <OutNowTileRow items={items} inset="l" onSelect={onSelect} />
      </VStack>
    </RaisedSurface>
  );
}
