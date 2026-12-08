import { HStack, Text, VStack, ZStack } from '../primitives';
import type { SeasonalPhase } from '../../models/Seasonality';
import { phaseTint } from '../seasonTints';

export interface SeasonStripCellData {
  id: string;
  /** "J", "F", "M"… */
  initial: string;
  phase: SeasonalPhase | null;
  isCurrent: boolean;
}

export interface SeasonStripProps {
  cells: SeasonStripCellData[];
}

/**
 * EXPLORATION: twelve months, each filled with its phase colour, this month outlined.
 * Swift: `HStack(spacing: 2) { ForEach(cells) { RoundedRectangle(cornerRadius: 3).fill(…) } }`, or a Swift Charts `BarMark` row.
 */
export function SeasonStrip({ cells }: SeasonStripProps) {
  return (
    <HStack spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
      {cells.map((cell) => (
        <VStack key={cell.id} spacing="xxs" frame={{ maxWidth: 'infinity' }}>
          <ZStack
            frame={{ maxWidth: 'infinity', height: 'seasonCellHeight' }}
            cornerRadius="xs"
            background={cell.phase ? phaseTint[cell.phase] : 'secondaryBackground'}
            stroke={cell.isCurrent ? { color: 'primary', width: 'emphasis' } : undefined}
          />
          <Text style="caption2" weight={cell.isCurrent ? 'bold' : 'regular'} color={cell.isCurrent ? 'primary' : 'secondary'}>
            {cell.initial}
          </Text>
        </VStack>
      ))}
    </HStack>
  );
}
