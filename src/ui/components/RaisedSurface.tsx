import type { ReactNode } from 'react';
import { VStack, type EdgeInsets, type Frame } from '../primitives';
import type { ColorToken, ElevationToken, RadiusToken, SpacingToken, StrokeWidthToken } from '../tokens';
import { spring } from '../motion';

export interface RaisedSurfaceProps {
  children: ReactNode;
  cornerRadius: RadiusToken;
  background?: ColorToken;
  strokeWidth?: StrokeWidthToken;
  dashed?: boolean;
  elevation?: ElevationToken;
  padding?: SpacingToken | EdgeInsets;
  frame?: Frame;
  clipped?: boolean;
  onTap?: () => void;
  accessibilityLabel?: string;
}

/**
 * Plain surface: hairline outline, optional soft shadow, presses down slightly when tappable.
 * Swift: a `ButtonStyle` / `ViewModifier` (`.raisedSurface(cornerRadius:)`) reading `configuration.isPressed`.
 */
export function RaisedSurface({
  children,
  cornerRadius,
  background = 'surface',
  strokeWidth = 'hairline',
  dashed = false,
  elevation = 'none',
  padding,
  frame,
  clipped = true,
  onTap,
  accessibilityLabel,
}: RaisedSurfaceProps) {
  return (
    <VStack
      frame={frame}
      alignment="leading"
      padding={padding}
      background={background}
      cornerRadius={cornerRadius}
      stroke={background === 'surface' || dashed ? { color: 'separator', width: strokeWidth, dashed } : undefined}
      shadow={elevation}
      clipped={clipped}
      onTap={onTap}
      accessibilityLabel={accessibilityLabel}
      whileTap={onTap ? { scale: 0.97, opacity: 0.7 } : undefined}
      transition={spring('snappy')}
    >
      {children}
    </VStack>
  );
}
