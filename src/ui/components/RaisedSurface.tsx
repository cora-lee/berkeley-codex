import type { ReactNode } from 'react';
import { VStack, ZStack, type EdgeInsets, type Frame } from '../primitives';
import type { ColorToken, ElevationToken, RadiusToken, SpacingToken, StrokeWidthToken } from '../tokens';
import { elevations } from '../tokens';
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
 * The Codex "sticker" look: outlined surface sitting on a hard offset shadow.
 * When tappable, the face presses down onto its shadow.
 * Swift: a `ButtonStyle` / `ViewModifier` (`.raisedSurface(cornerRadius:)`) reading `configuration.isPressed`.
 */
export function RaisedSurface({
  children,
  cornerRadius,
  background = 'surface',
  strokeWidth = 'regular',
  dashed = false,
  elevation = 'raised',
  padding,
  frame,
  clipped = true,
  onTap,
  accessibilityLabel,
}: RaisedSurfaceProps) {
  return (
    <ZStack frame={frame} onTap={onTap} accessibilityLabel={accessibilityLabel}>
      <VStack
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
        background="primary"
        cornerRadius={cornerRadius}
        style={{ y: elevations[elevation] }}
      />
      <VStack
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
        alignment="leading"
        padding={padding}
        background={background}
        cornerRadius={cornerRadius}
        stroke={{ color: 'accent', width: strokeWidth, dashed }}
        clipped={clipped}
        whileTap={onTap ? { y: elevations[elevation] } : undefined}
        transition={spring('snappy')}
      >
        {children}
      </VStack>
    </ZStack>
  );
}
