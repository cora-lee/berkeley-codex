import { RemoteImage, Text, VStack, ZStack } from '../primitives';
import { spring } from '../motion';

export interface PhotoMonthTileProps {
  /** "Apr" */
  label: string;
  count: number;
  /** Null when nobody has photographed it that month: a dashed empty square. */
  coverUrl: string | null;
  isSelected: boolean;
  /** The month the app is showing as now: its label is in the accent colour. */
  isCurrent: boolean;
  onTap: () => void;
}

/**
 * One month on a profile's calendar tab: a rounded cover photo with the month and photo count underneath.
 * The chosen month gets a ring, like a story highlight. Swift: a `Button` in a 4-column `LazyVGrid`.
 */
export function PhotoMonthTile({ label, count, coverUrl, isSelected, isCurrent, onTap }: PhotoMonthTileProps) {
  return (
    <VStack spacing="xxs" onTap={onTap} accessibilityLabel={`${label}, ${count} ${count === 1 ? 'photo' : 'photos'}${isCurrent ? ', this month' : ''}`}>
      <ZStack
        frame={{ width: 'photoMonthTile', height: 'photoMonthTile' }}
        cornerRadius="s"
        padding="xxxs"
        stroke={{ color: isSelected ? 'primary' : 'separator', width: isSelected ? 'emphasis' : 'hairline', dashed: coverUrl === null }}
        initial={false}
        animate={{ scale: isSelected ? 1 : 0.94 }}
        transition={spring('snappy')}
      >
        <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} cornerRadius="button" background="secondaryBackground" clipped>
          {coverUrl && <RemoteImage url={coverUrl} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} />}
        </ZStack>
      </ZStack>
      <VStack spacing="none">
        <Text style="footnote" weight={isSelected || isCurrent ? 'semibold' : 'regular'} color={isCurrent ? 'accent' : count > 0 ? 'primary' : 'tertiary'}>
          {label}
        </Text>
        <Text style="caption2" color={count > 0 ? 'secondary' : 'tertiary'}>
          {count}
        </Text>
      </VStack>
    </VStack>
  );
}
