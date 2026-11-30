import { SafeAreaInset, VStack } from '../primitives';
import { metrics } from '../tokens';
import { colorVar } from '../theme';
import { ScreenHeader, type ScreenHeaderProps } from './ScreenHeader';

/**
 * Header that floats over a scrolling screen. Content scrolls up underneath and fades out instead of being cut off.
 * Swift: `ScrollView { … }.safeAreaInset(edge: .top) { ScreenHeader(…).background(fade) }`.
 * Pair with `TopBarSpacer` at the top of the scroll content.
 */
export function TopBar(props: ScreenHeaderProps) {
  return (
    <div
      style={{
        alignSelf: 'stretch',
        display: 'flex',
        flexDirection: 'column',
        paddingBottom: metrics.topBarFade,
        background: `linear-gradient(to bottom, ${colorVar('background')} 0%, ${colorVar('background')} calc(100% - ${metrics.topBarFade}px), ${colorVar('clear')} 100%)`,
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
