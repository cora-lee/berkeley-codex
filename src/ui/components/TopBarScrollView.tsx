import { useState, type ReactNode } from 'react';
import { ScrollView, ZStack } from '../primitives';
import { TopBar } from './TopBar';
import type { ScreenHeaderProps } from './ScreenHeader';

export interface TopBarScrollViewProps extends ScreenHeaderProps {
  /** Scroll content. Start it with `TopBarSpacer` so it begins below the bar. */
  children: ReactNode;
  /** Floats over the content, under the bar, e.g. a bottom info sheet. */
  overlay?: ReactNode;
}

/**
 * A screen's scrolling content with the floating `TopBar` over it.
 * Swift: `ScrollView { content }.overlay { overlay }.safeAreaInset(edge: .top) { TopBar(isScrolled:) }`.
 *
 * `isScrolled` is trivial UI state and lives here, not in the screen, so the bar's fade only re-renders the bar.
 * Held by the screen, every scroll past the top re-ran the view model and re-rendered all the content (a dropped frame).
 */
export function TopBarScrollView({ children, overlay, ...header }: TopBarScrollViewProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  return (
    <ZStack alignment="top" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <ScrollView onScrolledChange={setIsScrolled}>{children}</ScrollView>
      {overlay}
      <TopBar isScrolled={isScrolled} {...header} />
    </ZStack>
  );
}
