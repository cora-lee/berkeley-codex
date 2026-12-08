import { motion, animate, useMotionValue } from 'framer-motion';
import { useDrag } from '@use-gesture/react';
import { HStack, Image, LazyVGrid, Spacer, Text, VStack } from '../primitives';
import { spring } from '../motion';
import type { CalendarCell } from '../../logic/calendar';
import { eventTint } from '../eventTints';
import { CalendarDayCell } from './CalendarDayCell';

/** How far (pt) or how fast a sideways swipe must go to change month. */
const SWIPE_DISTANCE = 48;
const SWIPE_VELOCITY = 0.4;
/** The grid follows the finger at half speed, so it feels attached without leaving the screen. */
const DRAG_RESISTANCE = 0.5;
/** Distance a new month slides in from. */
const PAGE_OFFSET = 40;

export interface MonthCalendarProps {
  /** Changes with the month, so the grid slides in. */
  id: string;
  /** "December 2026" */
  title: string;
  weekdayInitials: string[];
  cells: CalendarCell[];
  /** -1 slid back, 1 slid forward, 0 first show. */
  step: -1 | 0 | 1;
  canGoBack: boolean;
  /** Shows a "Today" button in the header. */
  showsTodayButton?: boolean;
  onToday?: () => void;
  onSelect: (date: string) => void;
  onPrevious: () => void;
  onNext: () => void;
}

/**
 * A month of dates with category dots, paged by the chevrons or a sideways swipe.
 * Swift: a custom `MonthGrid` view (`LazyVGrid` of 7 columns) in a `TabView(.page)` or with a `DragGesture`;
 * on the new-event form, `DatePicker(selection:in:displayedComponents: .date).datePickerStyle(.graphical)` is enough.
 */
export function MonthCalendar({
  id,
  title,
  weekdayInitials,
  cells,
  step,
  canGoBack,
  showsTodayButton = false,
  onToday,
  onSelect,
  onPrevious,
  onNext,
}: MonthCalendarProps) {
  const x = useMotionValue(0);
  const bind = useDrag(
    ({ down, movement: [mx], velocity: [vx], direction: [dx] }) => {
      const isBlocked = mx > 0 && !canGoBack;
      if (down) {
        x.set(isBlocked ? mx * DRAG_RESISTANCE * DRAG_RESISTANCE : mx * DRAG_RESISTANCE);
        return;
      }
      animate(x, 0, spring('pager'));
      const isSwipe = Math.abs(mx) > SWIPE_DISTANCE || vx > SWIPE_VELOCITY;
      if (!isSwipe || isBlocked) return;
      if (mx < 0 || dx < 0) onNext();
      else onPrevious();
    },
    { axis: 'x', filterTaps: true },
  );

  return (
    <VStack spacing="s" frame={{ maxWidth: 'infinity' }}>
      <HStack spacing="xxs" frame={{ maxWidth: 'infinity' }}>
        <Text style="title3">{title}</Text>
        <Spacer />
        {showsTodayButton && onToday && (
          <Text style="subheadline" weight="semibold" color="accent" padding={{ horizontal: 's', vertical: 'xs' }} onTap={onToday}>
            Today
          </Text>
        )}
        <HStack
          padding={{ horizontal: 'm', vertical: 's' }}
          onTap={canGoBack ? onPrevious : undefined}
          opacity={canGoBack ? 1 : 0.3}
          accessibilityLabel="Previous month"
        >
          <Image name="iconChevronLeft" foreground="primary" />
        </HStack>
        <HStack padding={{ horizontal: 'm', vertical: 's' }} onTap={onNext} accessibilityLabel="Next month">
          <Image name="iconChevron" foreground="primary" />
        </HStack>
      </HStack>
      <HStack frame={{ maxWidth: 'infinity' }}>
        {weekdayInitials.map((initial, index) => (
          <VStack key={index} frame={{ maxWidth: 'infinity' }}>
            <Text style="caption2" weight="semibold" color="secondary">
              {initial}
            </Text>
          </VStack>
        ))}
      </HStack>
      {/* Sideways swipes page the month; vertical drags still scroll the screen. */}
      <motion.div style={{ x, alignSelf: 'stretch' }}>
        <div {...bind()} style={{ touchAction: 'pan-y' }}>
          <VStack
            key={id}
            frame={{ maxWidth: 'infinity' }}
            initial={{ x: step * PAGE_OFFSET, opacity: step === 0 ? 1 : 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={spring('pager')}
          >
            <LazyVGrid columns={7}>
              {cells.map((cell) => (
                <CalendarDayCell
                  key={cell.id}
                  dayNumber={cell.dayNumber}
                  isSelected={cell.isSelected}
                  isToday={cell.isToday}
                  isDisabled={cell.isDisabled}
                  dots={cell.categories.map((category) => eventTint[category])}
                  onTap={() => {
                    if (cell.date) onSelect(cell.date);
                  }}
                />
              ))}
            </LazyVGrid>
          </VStack>
        </div>
      </motion.div>
    </VStack>
  );
}
