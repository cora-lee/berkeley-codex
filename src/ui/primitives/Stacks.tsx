import { Children, type CSSProperties, type ReactNode } from 'react';
import { motion, type MotionStyle } from 'framer-motion';
import { spacing as spacingScale, type SpacingToken } from '../tokens';
import { DrawnShape } from './DrawnShape';
import {
  AxisContext,
  resolveModifiers,
  hasDrawnShape,
  tapProps,
  useAxis,
  type MotionModifiers,
  type ViewModifiers,
} from './modifiers';

export type HorizontalAlignment = 'leading' | 'center' | 'trailing';
export type VerticalAlignment = 'top' | 'center' | 'bottom' | 'firstTextBaseline' | 'lastTextBaseline';
export type Alignment =
  | 'center'
  | 'top'
  | 'bottom'
  | 'leading'
  | 'trailing'
  | 'topLeading'
  | 'topTrailing'
  | 'bottomLeading'
  | 'bottomTrailing';

interface StackProps extends ViewModifiers, MotionModifiers {
  spacing?: SpacingToken;
  children?: ReactNode;
}

const horizontalToFlex: Record<HorizontalAlignment, CSSProperties['alignItems']> = {
  leading: 'flex-start',
  center: 'center',
  trailing: 'flex-end',
};

const verticalToFlex: Record<VerticalAlignment, CSSProperties['alignItems']> = {
  top: 'flex-start',
  center: 'center',
  bottom: 'flex-end',
  firstTextBaseline: 'baseline',
  lastTextBaseline: 'last baseline',
};

function splitMotion<P extends MotionModifiers>(props: P) {
  const { initial, animate, exit, transition, whileTap, layout, layoutId, style, custom, variants, ...rest } = props;
  return { motionProps: { initial, animate, exit, transition, whileTap, layout, layoutId, custom, variants }, style, rest };
}

export function VStack({ alignment = 'center', ...props }: StackProps & { alignment?: HorizontalAlignment }) {
  const parentAxis = useAxis();
  const { motionProps, style, rest } = splitMotion(props);
  const { spacing = 'none', children, ...modifiers } = rest;
  return (
    <motion.div
      {...motionProps}
      {...tapProps(modifiers)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: horizontalToFlex[alignment],
        gap: spacingScale[spacing],
        minWidth: 0,
        ...resolveModifiers(modifiers, parentAxis, true),
        ...style,
      } as MotionStyle}
    >
      {hasDrawnShape(modifiers) && (
        <DrawnShape stroke={modifiers.stroke} background={modifiers.background} drawn={modifiers.drawn} cornerRadius={modifiers.cornerRadius} />
      )}
      <AxisContext.Provider value="vertical">{children}</AxisContext.Provider>
    </motion.div>
  );
}

export function HStack({ alignment = 'center', ...props }: StackProps & { alignment?: VerticalAlignment }) {
  const parentAxis = useAxis();
  const { motionProps, style, rest } = splitMotion(props);
  const { spacing = 'none', children, ...modifiers } = rest;
  return (
    <motion.div
      {...motionProps}
      {...tapProps(modifiers)}
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: verticalToFlex[alignment],
        gap: spacingScale[spacing],
        minWidth: 0,
        ...resolveModifiers(modifiers, parentAxis, true),
        ...style,
      } as MotionStyle}
    >
      {hasDrawnShape(modifiers) && (
        <DrawnShape stroke={modifiers.stroke} background={modifiers.background} drawn={modifiers.drawn} cornerRadius={modifiers.cornerRadius} />
      )}
      <AxisContext.Provider value="horizontal">{children}</AxisContext.Provider>
    </motion.div>
  );
}

const alignmentToLayer: Record<Alignment, CSSProperties> = {
  center: { justifyContent: 'center', alignItems: 'center' },
  top: { justifyContent: 'flex-start', alignItems: 'center' },
  bottom: { justifyContent: 'flex-end', alignItems: 'center' },
  leading: { justifyContent: 'center', alignItems: 'flex-start' },
  trailing: { justifyContent: 'center', alignItems: 'flex-end' },
  topLeading: { justifyContent: 'flex-start', alignItems: 'flex-start' },
  topTrailing: { justifyContent: 'flex-start', alignItems: 'flex-end' },
  bottomLeading: { justifyContent: 'flex-end', alignItems: 'flex-start' },
  bottomTrailing: { justifyContent: 'flex-end', alignItems: 'flex-end' },
};

/**
 * SwiftUI ZStack: children overlap in one shared cell and are placed by `alignment`.
 * The single-cell grid is an implementation detail of this primitive only.
 */
export function ZStack({ alignment = 'center', ...props }: Omit<StackProps, 'spacing'> & { alignment?: Alignment }) {
  const parentAxis = useAxis();
  const { motionProps, style, rest } = splitMotion(props);
  const { children, ...modifiers } = rest;
  return (
    <motion.div
      {...motionProps}
      {...tapProps(modifiers)}
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gridTemplateRows: 'minmax(0, 1fr)',
        isolation: 'isolate',
        minWidth: 0,
        ...resolveModifiers(modifiers, parentAxis, true),
        ...style,
      } as MotionStyle}
    >
      {hasDrawnShape(modifiers) && (
        <DrawnShape stroke={modifiers.stroke} background={modifiers.background} drawn={modifiers.drawn} cornerRadius={modifiers.cornerRadius} />
      )}
      <AxisContext.Provider value="z">
        {Children.map(children, (child, index) =>
          child === null || child === undefined || child === false ? null : (
            <div
              className="zstack-layer"
              style={{
                gridArea: '1 / 1',
                // Later children always draw on top, even when an earlier one is transformed.
                position: 'relative',
                zIndex: index,
                display: 'flex',
                flexDirection: 'column',
                minWidth: 0,
                minHeight: 0,
                pointerEvents: 'none',
                ...alignmentToLayer[alignment],
              }}
            >
              {child}
            </div>
          ),
        )}
      </AxisContext.Provider>
    </motion.div>
  );
}

export function Spacer({ minLength = 'none' }: { minLength?: SpacingToken }) {
  const axis = useAxis();
  const min = spacingScale[minLength];
  return (
    <div
      aria-hidden
      style={{
        flex: '1 1 0',
        minWidth: axis === 'horizontal' ? min : 0,
        minHeight: axis === 'vertical' ? min : 0,
      }}
    />
  );
}
