import { HStack, VStack } from '../primitives';
import { Chip } from './Chip';
import type { FilterChipOption } from './FilterChipBar';

export interface ChoiceChipsProps<T extends string> {
  options: FilterChipOption<T>[];
  /** Chips per row. */
  perRow: number;
  onSelect: (id: T) => void;
}

/** Pick one of a few options, as wrapped chips. Swift: a `Grid` of chip `Button`s, or a `FlowLayout`. */
export function ChoiceChips<T extends string>({ options, perRow, onSelect }: ChoiceChipsProps<T>) {
  const rows = Array.from({ length: Math.ceil(options.length / perRow) }, (_, i) => options.slice(i * perRow, (i + 1) * perRow));
  return (
    <VStack alignment="leading" spacing="xs">
      {rows.map((row, index) => (
        <HStack key={index} spacing="xs">
          {row.map((option) => (
            <Chip key={option.id} title={option.label} variant={option.isSelected ? 'filled' : 'outline'} onTap={() => onSelect(option.id)} />
          ))}
        </HStack>
      ))}
    </VStack>
  );
}
