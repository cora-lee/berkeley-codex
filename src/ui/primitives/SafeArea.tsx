import { metrics } from '../tokens';

/**
 * Reserves the device safe area. SwiftUI respects safe areas automatically;
 * in the prototype the device frame sets the inset: the drawn status bar on desktop, the real one on a phone.
 */
export function SafeAreaInset({ edge }: { edge: 'top' | 'bottom' }) {
  return (
    <div
      aria-hidden
      style={{
        height:
          edge === 'top'
            ? `var(--safe-area-top, ${metrics.safeAreaTop}px)`
            : `var(--safe-area-bottom, ${metrics.safeAreaBottom}px)`,
        flexShrink: 0,
      }}
    />
  );
}
