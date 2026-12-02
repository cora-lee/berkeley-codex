import { SafeAreaInset, VStack } from '../primitives';
import { metrics } from '../tokens';
import { colorVar } from '../theme';
import { ScreenHeader, type ScreenHeaderProps } from './ScreenHeader';

export interface TopBarProps extends ScreenHeaderProps {
  /** Show the fade only once content scrolls under the header. At rest the header sits on plain background. */
  isScrolled?: boolean;
}

/**
 * Header that floats over a scrolling screen. Content scrolls up underneath and fades out instead of being cut off.
 * Swift: `ScrollView { … }.safeAreaInset(edge: .top) { ScreenHeader(…).background(fade) }`.
 * Pair with `TopBarSpacer` at the top of the scroll content.
 */
export function TopBar({ isScrolled = false, ...props }: TopBarProps) {
  return (
    <div
      style={{
        alignSelf: 'stretch',
        display: 'flex',
        flexDirection: 'column',
        paddingBottom: metrics.topBarFade,
        background: isScrolled
          ? `linear-gradient(to bottom, ${colorVar('background')} 0%, ${colorVar('background')} calc(100% - ${metrics.topBarFade}px), ${colorVar('clear')} 100%)`
          : `linear-gradient(to bottom, ${colorVar('background')} 0%, ${colorVar('background')} calc(100% - ${metrics.topBarFade}px), ${colorVar('clear')} calc(100% - ${metrics.topBarFade}px))`,
        pointerEvents: 'none',
      }}
    >
      <SafeAreaInset edge="top" />
      <VStack frame={{ maxWidth: 'infinity', height: 'topBarHeight' }} style={{ pointerEvents: 'auto' }}>
        <ScreenHeader {...props} />
      </VStack>
    </div>
  );
}

/** Space at the top of scroll content so it starts below the floating `TopBar`. */
export function TopBarSpacer() {
  return (
    <>
      <SafeAreaInset edge="top" />
      <VStack frame={{ height: 'topBarHeight' }} />
    </>
  );
}
