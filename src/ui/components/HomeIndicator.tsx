import { metrics, radii } from '../tokens';
import { colorVar } from '../theme';

/** NATIVE: system home indicator — drawn by iOS. Rendered here only for the prototype frame. */
export function HomeIndicator() {
  return (
    <div
      aria-hidden
      style={{
        width: metrics.homeIndicatorWidth,
        height: metrics.homeIndicatorHeight,
        borderRadius: radii.xs,
        backgroundColor: colorVar('primary'),
        marginBottom: metrics.homeIndicatorBottom,
        pointerEvents: 'none',
      }}
    />
  );
}
