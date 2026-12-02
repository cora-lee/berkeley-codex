import type { ReactNode } from 'react';
import { motion, type MotionStyle } from 'framer-motion';
import {
  fontFamily,
  fontWeights,
  textStyles,
  tracking as trackingScale,
  type ColorToken,
  type FontWeightToken,
  type TextStyleToken,
  type TrackingToken,
} from '../tokens';
import { colorVar } from '../theme';
import { resolveModifiers, tapProps, useAxis, type MotionModifiers, type ViewModifiers } from './modifiers';

export interface TextProps extends Omit<ViewModifiers, 'foreground'>, Pick<MotionModifiers, 'animate' | 'initial' | 'transition' | 'layout'> {
  children: ReactNode;
  style?: TextStyleToken;
  color?: ColorToken;
  weight?: FontWeightToken;
  tracking?: TrackingToken;
  italic?: boolean;
  textCase?: 'uppercase';
  multilineTextAlignment?: 'leading' | 'center' | 'trailing';
  lineLimit?: number;
}

const textAlign = { leading: 'left', center: 'center', trailing: 'right' } as const;

/** SwiftUI `Text` with `.font(.<style>)`, `.fontWeight`, `.tracking`, `.foregroundStyle`. */
export function Text({
  children,
  style = 'body',
  color = 'primary',
  weight,
  tracking = 'none',
  italic = false,
  textCase,
  multilineTextAlignment = 'leading',
  lineLimit,
  initial,
  animate,
  transition,
  layout,
  ...modifiers
}: TextProps) {
  const parentAxis = useAxis();
  const textStyle = textStyles[style];
  return (
    <motion.span
      initial={initial}
      animate={animate}
      transition={transition}
      layout={layout}
      {...tapProps(modifiers)}
      style={{
        fontFamily,
        fontSize: textStyle.size,
        lineHeight: textStyle.lineHeight === 'normal' ? 'normal' : `${textStyle.lineHeight}px`,
        fontWeight: fontWeights[weight ?? textStyle.weight],
        fontStyle: italic ? 'italic' : 'normal',
        letterSpacing: `${trackingScale[tracking]}em`,
        textTransform: textCase,
        textAlign: textAlign[multilineTextAlignment],
        color: colorVar(color),
        whiteSpace: lineLimit === 1 ? 'nowrap' : 'normal',
        overflow: lineLimit ? 'hidden' : undefined,
        textOverflow: lineLimit === 1 ? 'ellipsis' : undefined,
        display: lineLimit && lineLimit > 1 ? '-webkit-box' : 'block',
        WebkitLineClamp: lineLimit && lineLimit > 1 ? lineLimit : undefined,
        WebkitBoxOrient: lineLimit && lineLimit > 1 ? 'vertical' : undefined,
        minWidth: 0,
        // Truncating text never grows past the width its stack offers (SwiftUI's proposed width).
        maxWidth: lineLimit ? '100%' : undefined,
        userSelect: 'none',
        ...resolveModifiers(modifiers, parentAxis),
      } as MotionStyle}
    >
      {children}
    </motion.span>
  );
}
