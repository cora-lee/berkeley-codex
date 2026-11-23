import { metrics } from '../tokens';
import { colorVar } from '../theme';

/** Fades content out behind the floating tab bar. Figma: "Nav backdrop". Swift: `LinearGradient` in `.background`. */
export function TabBarBackdrop() {
  return (
    <div
      aria-hidden
      style={{
        height: metrics.navBackdropHeight,
        alignSelf: 'stretch',
        background: `linear-gradient(to bottom, ${colorVar('clear')}, ${colorVar('background')} 12%, ${colorVar('background')})`,
        pointerEvents: 'none',
      }}
    />
  );
}
