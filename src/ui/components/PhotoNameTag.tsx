import { HStack, Image, Text, ZStack } from '../primitives';
import type { ColorToken } from '../tokens';

export interface PhotoNameTagProps {
  name: string;
  tint: ColorToken;
  onTap: () => void;
}

/**
 * Capsule naming what a photo is of, pinned to its corner. Says both "this is a California Poppy"
 * and "tap to open it". Swift: `PhotoNameTag`, a `Button` with a capsule label, used as
 * `.overlay(alignment: .bottomLeading)` on the photo.
 */
export function PhotoNameTag({ name, tint, onTap }: PhotoNameTagProps) {
  return (
    <HStack
      spacing="xs"
      padding={{ leading: 's', trailing: 's', vertical: 'xs' }}
      background="scrim"
      cornerRadius="full"
      fixedSize
      onTap={onTap}
      accessibilityLabel={`Open ${name}`}
    >
      <ZStack
        frame={{ width: 'photoTagDot', height: 'photoTagDot' }}
        cornerRadius="full"
        background={tint}
        stroke={{ color: 'overlayText', width: 'regular' }}
      />
      <Text style="footnote" weight="semibold" color="overlayText" lineLimit={1}>
        {name}
      </Text>
      <Image name="iconChevron" foreground="overlayText" scale={0.85} />
    </HStack>
  );
}
