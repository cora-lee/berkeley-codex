import { useEffect, useRef } from 'react';

const DOUBLE_TAP_WINDOW_MS = 260;

/**
 * SwiftUI `.onTapGesture(count: 2)` + `.onTapGesture` with the single tap
 * deferred until the double-tap window has passed.
 */
export function useTapGestures(handlers: { onTap?: () => void; onDoubleTap?: () => void }) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(handlers);
  latest.current = handlers;

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    if (!latest.current.onDoubleTap) {
      latest.current.onTap?.();
      return;
    }
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
      latest.current.onDoubleTap();
      return;
    }
    timer.current = setTimeout(() => {
      timer.current = null;
      latest.current.onTap?.();
    }, DOUBLE_TAP_WINDOW_MS);
  };
}
