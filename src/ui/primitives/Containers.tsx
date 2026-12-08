import type { ReactNode } from 'react';
import { spacing as spacingScale, type SpacingToken } from '../tokens';
import { colorVar } from '../theme';
import { AxisContext, resolveModifiers, useAxis, type ViewModifiers } from './modifiers';

interface ScrollViewProps extends ViewModifiers {
  children: ReactNode;
  showsIndicators?: boolean;
  /** Swift: `.onScrollGeometryChange(for: Bool.self) { $0.contentOffset.y > 0 }` — true once content has scrolled. */
  onScrolledChange?: (isScrolled: boolean) => void;
  /** Size to the content (up to `frame.maxHeight`) instead of filling the parent. Swift: `.scrollBounceBehavior(.basedOnSize)` inside a `.frame(maxHeight:)`. */
  fitsContent?: boolean;
  /** `ScrollView(.horizontal)`: content lays out in a row and scrolls sideways. */
  axis?: 'vertical' | 'horizontal';
}

/** SwiftUI `ScrollView(.vertical)` (or `.horizontal` with `axis`). Pair with `LazyVStack` / `LazyHStack`-style content. */
export function ScrollView({ children, showsIndicators = false, onScrolledChange, fitsContent = false, axis = 'vertical', ...modifiers }: ScrollViewProps) {
  const parentAxis = useAxis();
  if (axis === 'horizontal') {
    return (
      <div
        className={showsIndicators ? undefined : 'scroll-hidden'}
        style={{
          alignSelf: 'stretch',
          minWidth: 0,
          overflowX: 'auto',
          overflowY: 'hidden',
          WebkitOverflowScrolling: 'touch',
          overscrollBehavior: 'contain',
          ...resolveModifiers(modifiers, parentAxis),
        }}
      >
        <AxisContext.Provider value="horizontal">
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'stretch', width: 'max-content' }}>{children}</div>
        </AxisContext.Provider>
      </div>
    );
  }
  return (
    <div
      className={showsIndicators ? undefined : 'scroll-hidden'}
      onScroll={onScrolledChange ? (e) => onScrolledChange(e.currentTarget.scrollTop > 0) : undefined}
      style={{
        flex: fitsContent ? '0 1 auto' : '1 1 0',
        minHeight: 0,
        alignSelf: 'stretch',
        overflowY: 'auto',
        overflowX: 'hidden',
        WebkitOverflowScrolling: 'touch',
        overscrollBehavior: 'contain',
        ...resolveModifiers(modifiers, parentAxis),
      }}
    >
      <AxisContext.Provider value="vertical">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>{children}</div>
      </AxisContext.Provider>
    </div>
  );
}

interface LazyVGridProps extends ViewModifiers {
  columns: number;
  spacing?: SpacingToken;
  children: ReactNode;
}

/** SwiftUI `LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: n), spacing:)`. */
export function LazyVGrid({ columns, spacing = 'none', children, ...modifiers }: LazyVGridProps) {
  const parentAxis = useAxis();
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gap: spacingScale[spacing],
        alignSelf: 'stretch',
        ...resolveModifiers(modifiers, parentAxis),
      }}
    >
      <AxisContext.Provider value="z">{children}</AxisContext.Provider>
    </div>
  );
}

/** SwiftUI `Divider()` tinted with a color token. */
export function Divider({ color = 'separator' }: { color?: 'separator' | 'primary' }) {
  const axis = useAxis();
  return (
    <div
      aria-hidden
      style={
        axis === 'horizontal'
          ? { width: 1, alignSelf: 'stretch', backgroundColor: colorVar(color), flexShrink: 0 }
          : { height: 1, alignSelf: 'stretch', backgroundColor: colorVar(color), flexShrink: 0 }
      }
    />
  );
}
