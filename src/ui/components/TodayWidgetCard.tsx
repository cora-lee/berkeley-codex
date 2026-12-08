import { Divider, HStack, Spacer, Text, VStack } from '../primitives';
import { RaisedSurface } from './RaisedSurface';
import { OutNowTileRow, type OutNowTileData } from './OutNowTileRow';

export interface TodayWidgetCardProps {
  /** e.g. "54°". */
  temperature: string;
  /** e.g. "Drizzling". */
  skyLabel: string;
  /** e.g. "Rainy season · until February". */
  seasonEyebrow: string;
  headline: string;
  items: OutNowTileData[];
  onSelect: (targetId: string) => void;
}

/**
 * EXPLORATION (today card, weather widget): borrows the Weather widget's big number so conditions scan in a glance,
 * then a divider and the headline as plain body copy.
 * Swift: `HStack(alignment: .firstTextBaseline) { Text(temp).font(.largeTitle.weight(.light)); … }`.
 * NATIVE: WeatherKit SF Symbol next to the sky label, see NATIVE_TODO.md.
 */
export function TodayWidgetCard({ temperature, skyLabel, seasonEyebrow, headline, items, onSelect }: TodayWidgetCardProps) {
  return (
    <RaisedSurface cornerRadius="l" padding={{ vertical: 'l' }} frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="m" frame={{ maxWidth: 'infinity' }}>
        <VStack alignment="leading" spacing="m" padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
          <HStack alignment="bottom" spacing="s" frame={{ maxWidth: 'infinity' }}>
            <Text style="largeTitle" weight="light">
              {temperature}
            </Text>
            <VStack alignment="leading" spacing="none" padding={{ bottom: 'xxs' }}>
              <Text style="subheadline" weight="semibold">
                {skyLabel}
              </Text>
              <Text style="footnote" color="secondary" lineLimit={1}>
                {seasonEyebrow}
              </Text>
            </VStack>
            <Spacer />
          </HStack>
          <Divider />
          <Text style="callout">{headline}</Text>
        </VStack>
        <OutNowTileRow items={items} inset="l" onSelect={onSelect} />
      </VStack>
    </RaisedSurface>
  );
}
