import { HStack, Text, VStack, ZStack } from '../primitives';
import type { SeasonalPhase } from '../../models/Seasonality';
import { phaseTint } from '../seasonTints';
import { RaisedSurface } from './RaisedSurface';
import { SeasonStrip, type SeasonStripCellData } from './SeasonStrip';

export interface SeasonLegendItem {
  id: string;
  phase: SeasonalPhase;
  label: string;
}

export interface SeasonCalendarCardProps {
  /** e.g. "Blooming just started · Dec – Mar". */
  status: string;
  /** What to look for, plus today's nudge, e.g. "Pink-white bells". */
  detail: string;
  cells: SeasonStripCellData[];
  legend: SeasonLegendItem[];
}

/** EXPLORATION (profile): "When to look", replacing the free-text Blooms row. */
export function SeasonCalendarCard({ status, detail, cells, legend }: SeasonCalendarCardProps) {
  return (
    <RaisedSurface cornerRadius="l" padding="l" frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="m" frame={{ maxWidth: 'infinity' }}>
        <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
          <Text style="caption2" color="secondary">
            WHEN TO LOOK
          </Text>
          <Text style="headline">{status}</Text>
          <Text style="subheadline" color="secondary">
            {detail}
          </Text>
        </VStack>
        <SeasonStrip cells={cells} />
        <HStack spacing="m">
          {legend.map((item) => (
            <HStack key={item.id} spacing="xxs">
              <ZStack frame={{ width: 'seasonDot', height: 'seasonDot' }} cornerRadius="full" background={phaseTint[item.phase]} />
              <Text style="caption2" color="secondary">
                {item.label}
              </Text>
            </HStack>
          ))}
        </HStack>
      </VStack>
    </RaisedSurface>
  );
}
