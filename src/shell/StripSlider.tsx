import { useRef, useState, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { useDrag } from '@use-gesture/react';
import { HStack, Text, VStack, ZStack } from '../ui/primitives';
import { metrics, radii, strokeWidths, type ColorToken } from '../ui/tokens';
import { colorVar } from '../ui/theme';
import { spring } from '../ui/motion';

export interface StripSliderCell {
  id: string;
  color: ColorToken;
  isCurrent: boolean;
}

/** Cells that share one label underneath: a month, or six hours. */
export interface StripSliderGroup {
  id: string;
  label: string;
  cells: StripSliderCell[];
}

export interface StripSliderProps {
  groups: StripSliderGroup[];
  /** Month initials sit centred under their cell; hour labels start where their hour starts. */
  labelAlignment: 'center' | 'leading';
  /** 0…1 across the strip. */
  position: number;
  accessibilityLabel: string;
  valueText: string;
  onChange: (position: number) => void;
  /** Arrow keys: -1 or 1, and a bigger step with Shift. */
  onStep: (direction: -1 | 1, isLarge: boolean) => void;
}

/**
 * PROTOTYPE ONLY (presenter panel): a row of colour cells, like the season strip on a profile, with a knob to drag.
 * Swift: the same `HStack` of `RoundedRectangle`s with a `DragGesture(minimumDistance: 0)` moving an overlaid knob.
 */
export function StripSlider({ groups, labelAlignment, position, accessibilityLabel, valueText, onChange, onStep }: StripSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  // Trivial UI state: the knob follows the finger exactly while dragging, and springs when the value jumps.
  const [isDragging, setDragging] = useState(false);

  const bind = useDrag(
    ({ xy: [x], first, last }) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0) return;
      if (first) setDragging(true);
      if (last) setDragging(false);
      onChange(Math.min(Math.max((x - rect.left) / rect.width, 0), 1));
    },
    { filterTaps: false, pointer: { capture: true } },
  );

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    onStep(event.key === 'ArrowLeft' ? -1 : 1, event.shiftKey);
  };

  return (
    <div
      ref={trackRef}
      {...bind()}
      role="slider"
      tabIndex={0}
      aria-label={accessibilityLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position * 100)}
      aria-valuetext={valueText}
      onKeyDown={onKeyDown}
      style={{ position: 'relative', width: '100%', touchAction: 'none', cursor: 'pointer', userSelect: 'none' }}
    >
      <HStack spacing="xxxs" alignment="top" frame={{ maxWidth: 'infinity' }}>
        {groups.map((group) => {
          const isCurrent = group.cells.some((cell) => cell.isCurrent);
          return (
            <VStack key={group.id} spacing="xxs" alignment={labelAlignment} frame={{ maxWidth: 'infinity' }}>
              <HStack spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
                {group.cells.map((cell) => (
                  <ZStack
                    key={cell.id}
                    frame={{ maxWidth: 'infinity', height: 'seasonCellHeight' }}
                    cornerRadius="xs"
                    background={cell.color}
                    stroke={cell.isCurrent ? { color: 'primary', width: 'emphasis' } : undefined}
                  />
                ))}
              </HStack>
              <Text style="caption2" weight={isCurrent ? 'bold' : 'regular'} color={isCurrent ? 'primary' : 'secondary'} lineLimit={1}>
                {group.label}
              </Text>
            </VStack>
          );
        })}
      </HStack>
      {/* Overlay knob. Swift: `.overlay(alignment: .leading) { Knob().offset(x: width * position) }`. */}
      <motion.div
        aria-hidden
        initial={false}
        animate={{ left: `${position * 100}%` }}
        transition={isDragging ? { duration: 0 } : spring('snappy')}
        style={{
          position: 'absolute',
          top: (metrics.seasonCellHeight - metrics.sliderThumbHeight) / 2,
          width: metrics.sliderThumbWidth,
          height: metrics.sliderThumbHeight,
          marginLeft: -metrics.sliderThumbWidth / 2,
          borderRadius: radii.xs,
          background: colorVar('background'),
          border: `${strokeWidths.emphasis}px solid ${colorVar('primary')}`,
          boxSizing: 'border-box',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
