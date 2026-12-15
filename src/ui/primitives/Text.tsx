import type { ReactNode } from 'react';
import { motion, type MotionStyle } from 'framer-motion';
import {
  fontFamilies,
  fontWeightFor,
  metrics,
  textStyles,
  tracking as trackingScale,
  type ColorToken,
  type FontDesignToken,
  type FontWeightToken,
  type TextStyleToken,
  type TrackingToken,
} from '../tokens';
import { colorVar } from '../theme';
import { resolveModifiers, tapProps, useAxis, type MotionModifiers, type ViewModifiers } from './modifiers';

export interface TextProps extends Omit<ViewModifiers, 'foreground'>, Pick<MotionModifiers, 'animate' | 'initial' | 'transition' | 'layout'> {
  children: ReactNode;
  style?: TextStyleToken;
  /** Overrides the style's typeface, keeping its size (SwiftUI `.custom(_:size:relativeTo:)`). */
  design?: FontDesignToken;
  color?: ColorToken;
  weight?: FontWeightToken;
  tracking?: TrackingToken;
  italic?: boolean;
  /** SwiftUI `.textCase(_:)`. */
  textCase?: 'uppercase' | 'lowercase';
  multilineTextAlignment?: 'leading' | 'center' | 'trailing';
  lineLimit?: number;
  /** Outline around the glyphs, for text drawn straight onto busy art such as the map. */
  halo?: ColorToken;
}

const textAlign = { leading: 'left', center: 'center', trailing: 'right' } as const;

/** SwiftUI `Text` with `.font(.<style>)`, `.fontWeight`, `.tracking`, `.foregroundStyle`. */
export function Text({
  children,
  style = 'body',
  design: designOverride,
  color = 'primary',
  weight,
  tracking,
  italic = false,
  textCase,
  multilineTextAlignment = 'leading',
  lineLimit,
  halo,
  initial,
  animate,
  transition,
  layout,
  ...modifiers
}: TextProps) {
  const parentAxis = useAxis();
  const textStyle = textStyles[style];
  const design = designOverride ?? textStyle.design;
  return (
    <motion.span
      initial={initial}
      animate={animate}
      transition={transition}
      layout={layout}
      {...tapProps(modifiers)}
      style={{
        fontFamily: fontFamilies[design],
        fontSize: textStyle.size,
        lineHeight: textStyle.lineHeight === 'normal' ? 'normal' : `${textStyle.lineHeight}px`,
        fontWeight: fontWeightFor(design, weight ?? textStyle.weight),
        fontStyle: italic ? 'italic' : 'normal',
        letterSpacing: `${tracking ? trackingScale[tracking] : (textStyle.tracking ?? 0)}em`,
        textTransform: textCase,
        textAlign: textAlign[multilineTextAlignment],
        color: colorVar(color),
        textShadow: halo ? haloShadow(halo) : undefined,
        whiteSpace: lineLimit === 1 ? 'nowrap' : 'normal',
        overflow: lineLimit ? 'hidden' : undefined,
        textOverflow: lineLimit === 1 ? 'ellipsis' : undefined,
        display: lineLimit && lineLimit > 1 ? '-webkit-box' : 'block',
        WebkitLineClamp: lineLimit && lineLimit > 1 ? lineLimit : undefined,
        WebkitBoxOrient: lineLimit && lineLimit > 1 ? 'vertical' : undefined,
        minWidth: 0,
        // Truncating text never grows past the width its stack offers (SwiftUI's proposed width).
        maxWidth: lineLimit ? '100%' : undefined,
        // Selectable so copy can be lifted out of the prototype. Swift: `.textSelection(.enabled)` only where wanted.
        userSelect: 'text',
        WebkitUserSelect: 'text',
        ...resolveModifiers(modifiers, parentAxis),
      } as MotionStyle}
    >
      {children}
    </motion.span>
  );
}

/**
 * A solid outline built from shadows offset all the way round, softened by one blurred shadow.
 * Swift: stack `.shadow(color: halo, radius: 0, x: dx, y: dy)` for each offset (or draw the text in a `Canvas`
 * with a stroked copy underneath).
 */
function haloShadow(token: ColorToken): string {
  const color = colorVar(token);
  const r = metrics.textHalo;
  const offsets = Array.from({ length: 16 }, (_, i) => {
    const angle = (i / 16) * Math.PI * 2;
    return `${(Math.cos(angle) * r).toFixed(2)}px ${(Math.sin(angle) * r).toFixed(2)}px 0 ${color}`;
  });
  // Two soft rings knock back busy art (dither, dots, stitches) just around the words.
  return [...offsets, `0 0 ${r * 2}px ${color}`].join(', ');
}
