import { metrics } from '../tokens';

/**
 * Reserves the device safe area. SwiftUI respects safe areas automatically;
 * in the prototype the status bar and home indicator are drawn by the device frame.
 */
export function SafeAreaInset({ edge }: { edge: 'top' | 'bottom' }) {
  return (
    <div
      aria-hidden
      style={{ height: edge === 'top' ? metrics.safeAreaTop : metrics.safeAreaBottom, flexShrink: 0 }}
    />
  );
}
