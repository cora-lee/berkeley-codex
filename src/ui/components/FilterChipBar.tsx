import { HStack, ScrollView } from '../primitives';
import { Chip } from './Chip';

export interface FilterChipOption<T extends string> {
  id: T;
  label: string;
  isSelected: boolean;
}

export interface FilterChipBarProps<T extends string> {
  options: FilterChipOption<T>[];
  onSelect: (id: T) => void;
}

/** A row of filter chips that scrolls sideways. Swift: `ScrollView(.horizontal) { HStack { ForEach … } }`. */
export function FilterChipBar<T extends string>({ options, onSelect }: FilterChipBarProps<T>) {
  return (
    <ScrollView axis="horizontal">
      <HStack spacing="xs" padding={{ horizontal: 'l', vertical: 'xxs' }}>
        {options.map((option) => (
          <Chip
            key={option.id}
            title={option.label}
            variant={option.isSelected ? 'filled' : 'outline'}
            onTap={() => onSelect(option.id)}
          />
        ))}
      </HStack>
    </ScrollView>
  );
}
