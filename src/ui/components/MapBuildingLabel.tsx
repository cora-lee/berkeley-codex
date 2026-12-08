import { Text, VStack } from '../primitives';

/**
 * How a name stands off the map. `halo` outlines the letters, enough on calm, flat colour.
 * `plate` sets the name on a small solid tag, for patterned maps (dither, dots, stitches) where a halo
 * still lets the pattern crowd the letters. Swift: `enum MapLabelBackdrop`.
 */
export type MapLabelBackdrop = 'halo' | 'plate';

export interface MapBuildingLabelProps {
  text: string;
  backdrop: MapLabelBackdrop;
}

/**
 * A building's name drawn on the map: dark on light (light on dark in dark mode), always over its own
 * backdrop colour so it reads on roofs, lawns, dither and stitches alike. Swift: a `Text` with stacked shadows
 * or a `.background(.mapLabelHalo, in: .rect(cornerRadius:))`, placed like a non-interactive `Annotation`.
 */
export function MapBuildingLabel({ text, backdrop }: MapBuildingLabelProps) {
  const label = (
    <Text
      style="caption2"
      weight="semibold"
      color="mapLabel"
      halo={backdrop === 'halo' ? 'mapLabelHalo' : undefined}
      multilineTextAlignment="center"
      lineLimit={2}
      frame={{ maxWidth: 'mapLabelMaxWidth' }}
    >
      {text}
    </Text>
  );
  if (backdrop === 'halo') return label;
  return (
    <VStack padding={{ horizontal: 'xxs', vertical: 'xxxs' }} background="mapLabelHalo" cornerRadius="xs">
      {label}
    </VStack>
  );
}
