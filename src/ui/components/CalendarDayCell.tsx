import { HStack, Text, VStack, ZStack } from '../primitives';
import type { ColorToken } from '../tokens';
import { spring } from '../motion';

export interface CalendarDayCellProps {
  /** Null draws an empty padding cell. */
  dayNumber: number | null;
  isSelected: boolean;
  isToday: boolean;
  isDisabled: boolean;
  /** One dot per event category on this day. */
  dots: ColorToken[];
  onTap: () => void;
}

/**
 * One date in a month grid, iOS Calendar style: today in the accent colour, the selected day in a filled circle,
 * category dots underneath. Swift: a `Button` in a `LazyVGrid` cell.
 */
export function CalendarDayCell({ dayNumber, isSelected, isToday, isDisabled, dots, onTap }: CalendarDayCellProps) {
  if (dayNumber === null) return <VStack frame={{ height: 'calendarDayCell' }} />;
  const fill: ColorToken = isSelected ? (isToday ? 'accent' : 'primary') : 'clear';
  const ink: ColorToken = isSelected ? (isToday ? 'onAccent' : 'background') : isDisabled ? 'tertiary' : isToday ? 'accent' : 'primary';
  return (
    <VStack
      spacing="xxxs"
      frame={{ height: 'calendarDayCell', maxWidth: 'infinity' }}
      onTap={isDisabled ? undefined : onTap}
      accessibilityLabel={`${dayNumber}${isToday ? ', today' : ''}${dots.length > 0 ? `, ${dots.length} kinds of event` : ''}`}
    >
      <ZStack
        frame={{ width: 'calendarDayCircle', height: 'calendarDayCircle' }}
        cornerRadius="full"
        background={fill}
        initial={false}
        animate={{ scale: isSelected ? 1 : 0.92 }}
        transition={spring('snappy')}
      >
        <Text style="callout" weight={isSelected || isToday ? 'semibold' : 'regular'} color={ink}>
          {dayNumber}
        </Text>
      </ZStack>
      <HStack spacing="xxxs" frame={{ height: 'calendarDot' }}>
        {dots.map((tint, index) => (
          <VStack key={index} frame={{ width: 'calendarDot', height: 'calendarDot' }} cornerRadius="full" background={tint} />
        ))}
      </HStack>
    </VStack>
  );
}
