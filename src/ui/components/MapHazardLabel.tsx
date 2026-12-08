import { Text, VStack } from '../primitives';
import type { HazardTone } from '../../models/WeatherAlert';

export interface MapHazardLabelProps {
  /** e.g. "Flood risk · Strawberry Creek" */
  text: string;
  tone: HazardTone;
}

/**
 * Names a shaded hazard area on the map, so the colour isn't the only signal. Not tappable.
 * Swift: an `Annotation` with `.annotationTitles(.hidden)` and `.allowsHitTesting(false)`.
 */
export function MapHazardLabel({ text, tone }: MapHazardLabelProps) {
  const tint = tone === 'severe' ? 'alertSevere' : 'alertCaution';
  return (
    <VStack
      padding={{ horizontal: 's', vertical: 'xxs' }}
      background={tone === 'severe' ? 'alertSevereBackground' : 'alertCautionBackground'}
      cornerRadius="full"
      stroke={{ color: tint, width: 'regular' }}
      allowsHitTesting={false}
      accessibilityLabel={text}
    >
      <Text style="caption" weight="semibold" color={tint} lineLimit={1}>
        {text}
      </Text>
    </VStack>
  );
}
