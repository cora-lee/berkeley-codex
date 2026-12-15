import { createContext, useContext, type CSSProperties } from 'react';
import type { MotionProps } from 'framer-motion';
import {
  blurRadii,
  elevations,
  metrics,
  radii,
  spacing,
  strokeWidths,
  type BlurToken,
  type ColorToken,
  type ElevationToken,
  type MetricToken,
  type RadiusToken,
  type SpacingToken,
  type StrokeWidthToken,
} from '../tokens';
import { colorVar } from '../theme';

export type Axis = 'vertical' | 'horizontal' | 'z';

/** The axis of the nearest parent stack, so `frame(maxWidth: .infinity)` resolves like SwiftUI. */
export const AxisContext = createContext<Axis>('vertical');

export interface EdgeInsets {
  top?: SpacingToken;
  bottom?: SpacingToken;
  leading?: SpacingToken;
  trailing?: SpacingToken;
  horizontal?: SpacingToken;
  vertical?: SpacingToken;
}

export type FrameDimension = MetricToken | 'infinity';

export interface Frame {
  width?: MetricToken;
  height?: MetricToken;
  minHeight?: MetricToken;
  maxWidth?: FrameDimension;
  maxHeight?: FrameDimension;
}

export interface Stroke {
  color?: ColorToken;
  width?: StrokeWidthToken;
  dashed?: boolean;
}

/** SwiftUI view modifiers shared by every primitive. */
export interface ViewModifiers {
  padding?: SpacingToken | EdgeInsets;
  frame?: Frame;
  background?: ColorToken;
  /**
   * Draw the background by hand too, with wobbly edges: filled buttons, chips and selection pills.
   * Swift: `.background(DrawnRoundedRectangle(cornerRadius:).fill(color))`. Stack strokes are always drawn by hand.
   */
  drawn?: boolean;
  foreground?: ColorToken;
  cornerRadius?: RadiusToken;
  stroke?: Stroke;
  shadow?: ElevationToken;
  /** `.blur(radius:)` */
  blur?: BlurToken;
  clipped?: boolean;
  opacity?: number;
  /** `.layoutPriority` — lets a child keep its size before siblings shrink. */
  fixedSize?: boolean;
  onTap?: () => void;
  accessibilityLabel?: string;
  /** `.allowsHitTesting(false)` */
  allowsHitTesting?: boolean;
}

/** Animation hooks passed straight to Framer Motion (`withAnimation`, `.transition`, `matchedGeometryEffect`). */
export type MotionModifiers = Pick<
  MotionProps,
  'initial' | 'animate' | 'exit' | 'transition' | 'whileTap' | 'layout' | 'layoutId' | 'style' | 'custom' | 'variants'
>;

export function useAxis(): Axis {
  return useContext(AxisContext);
}

function resolvePadding(padding: ViewModifiers['padding']): CSSProperties {
  if (padding === undefined) return {};
  if (typeof padding === 'string') return { padding: spacing[padding] };
  const v = padding.vertical ? spacing[padding.vertical] : 0;
  const h = padding.horizontal ? spacing[padding.horizontal] : 0;
  return {
    paddingTop: padding.top ? spacing[padding.top] : v,
    paddingBottom: padding.bottom ? spacing[padding.bottom] : v,
    paddingLeft: padding.leading ? spacing[padding.leading] : h,
    paddingRight: padding.trailing ? spacing[padding.trailing] : h,
  };
}

function resolveFrame(frame: Frame | undefined, parentAxis: Axis): CSSProperties {
  if (!frame) return {};
  const style: CSSProperties = {};
  if (frame.width) {
    style.width = metrics[frame.width];
    style.flexShrink = 0;
  }
  if (frame.height) {
    style.height = metrics[frame.height];
    style.flexShrink = 0;
  }
  if (frame.minHeight) style.minHeight = metrics[frame.minHeight];
  if (frame.maxWidth === 'infinity') {
    if (parentAxis === 'horizontal') Object.assign(style, { flex: '1 1 0', minWidth: 0 });
    else Object.assign(style, { alignSelf: 'stretch', width: '100%' });
  } else if (frame.maxWidth) {
    style.maxWidth = metrics[frame.maxWidth];
  }
  if (frame.maxHeight === 'infinity') {
    if (parentAxis === 'vertical') Object.assign(style, { flex: '1 1 0', minHeight: 0 });
    // In a ZStack layer, grow to the shared cell but keep contributing content height to it.
    else if (parentAxis === 'z') Object.assign(style, { flex: '1 1 auto', minHeight: 0 });
    else Object.assign(style, { alignSelf: 'stretch', height: '100%' });
  } else if (frame.maxHeight) {
    style.maxHeight = metrics[frame.maxHeight];
  }
  return style;
}

/** True when a stack draws its stroke or background by hand with a `DrawnShape`. */
export function hasDrawnShape(m: ViewModifiers): boolean {
  return Boolean(m.stroke || (m.drawn && m.background));
}

/** `canDrawStroke`: the caller renders a `DrawnShape` for its stroke and drawn background (stacks do). */
export function resolveModifiers(m: ViewModifiers, parentAxis: Axis, canDrawStroke = false): CSSProperties {
  const style: CSSProperties = {
    ...resolvePadding(m.padding),
    ...resolveFrame(m.frame, parentAxis),
  };
  const drawsShape = canDrawStroke && hasDrawnShape(m);
  // A drawn shape sits behind and above the content, positioned against this view.
  if (drawsShape) Object.assign(style, { position: 'relative', isolation: 'isolate' });
  if (m.background && !(drawsShape && m.drawn)) style.backgroundColor = colorVar(m.background);
  if (m.foreground) style.color = colorVar(m.foreground);
  if (m.cornerRadius) style.borderRadius = radii[m.cornerRadius];
  if (m.stroke) {
    const width = strokeWidths[m.stroke.width ?? 'hairline'];
    const line = `${width}px ${m.stroke.dashed ? 'dashed' : 'solid'} ${colorVar(m.stroke.color ?? 'separator')}`;
    // Stacks draw the outline by hand with a `DrawnShape` (Figma "drawn / box").
    if (!drawsShape) {
      // A border, not an inset outline: clipped content (a sideways ScrollView) can paint over an outline, never over a border.
      // With border-box sizing it sits inside the frame, like SwiftUI's `.strokeBorder`.
      style.border = line;
    }
  }
  if (m.shadow && m.shadow !== 'none') {
    style.boxShadow = `0 ${elevations[m.shadow]}px ${elevations[m.shadow] * 6}px rgba(0, 0, 0, 0.12)`;
  }
  if (m.blur && m.blur !== 'none') style.filter = `blur(${blurRadii[m.blur]}px)`;
  if (m.clipped) style.overflow = 'hidden';
  if (m.opacity !== undefined) style.opacity = m.opacity;
  if (m.fixedSize) style.flexShrink = 0;
  if (m.onTap) style.cursor = 'pointer';
  if (m.allowsHitTesting === false) style.pointerEvents = 'none';
  // Tappable views stay tappable inside a pass-through overlay, as SwiftUI buttons do over Spacers.
  else if (m.onTap) style.pointerEvents = 'auto';
  return style;
}

export function tapProps(m: ViewModifiers) {
  if (!m.onTap) return m.accessibilityLabel ? { 'aria-label': m.accessibilityLabel } : {};
  const onTap = m.onTap;
  return {
    role: 'button',
    tabIndex: 0,
    'aria-label': m.accessibilityLabel,
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      onTap();
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onTap();
      }
    },
  };
}
