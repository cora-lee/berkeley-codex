import { Text, ZStack } from '../primitives';
import { spring } from '../motion';

/** Swift: `enum MapReportPinState { case open, likelyFixed }` */
export type MapReportPinState = 'open' | 'likelyFixed';

export interface MapReportPinProps {
  /** e.g. "Maintenance request: Litter" */
  label: string;
  /** `likelyFixed`: students say it's gone, so the pin fades to a check. */
  state?: MapReportPinState;
  isSelected?: boolean;
  /** Absent for the pin that marks a spot while reporting, which isn't tappable. */
  onTap?: () => void;
}

/**
 * A maintenance request, at the spot it was reported. Open requests show "!"; ones students say are gone show a check.
 * Swift: the content of a MapKit `Annotation`.
 */
export function MapReportPin({ label, state = 'open', isSelected = false, onTap }: MapReportPinProps) {
  const isOpen = state === 'open';
  return (
    <ZStack
      frame={{ width: 'mysteryPin', height: 'mysteryPin' }}
      background={isOpen ? 'careBackground' : 'surface'}
      cornerRadius="full"
      stroke={{ color: isOpen ? 'care' : 'separator', width: 'emphasis' }}
      allowsHitTesting={onTap !== undefined}
      onTap={onTap}
      accessibilityLabel={label}
      initial={false}
      animate={{ scale: isSelected ? 1.15 : 1 }}
      transition={spring('bouncy')}
    >
      <Text style="headline" color={isOpen ? 'care' : 'secondary'}>
        {isOpen ? '!' : '✓'}
      </Text>
    </ZStack>
  );
}
