import { useEffect, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';

export interface TimelineViewProps {
  /** How often the content redraws. */
  framesPerSecond: number;
  /** Draws the content for a moment: seconds since it appeared, on a frame boundary. */
  children: (time: number) => ReactNode;
}

/**
 * SwiftUI `TimelineView(.periodic(from: .now, by: 1 / framesPerSecond)) { context in … }`.
 * Redraws its content on a fixed beat, for ambient animation that isn't a response to a touch. Holds still at time 0
 * when the person has asked for reduced motion (`@Environment(\.accessibilityReduceMotion)`).
 * The clock is trivial view state, like SwiftUI's own; only this view's content redraws, not the screen around it.
 */
export function TimelineView({ framesPerSecond, children }: TimelineViewProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      setFrame(Math.floor(((now - start) / 1000) * framesPerSecond));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [framesPerSecond, reduceMotion]);

  return <>{children(reduceMotion ? 0 : frame / framesPerSecond)}</>;
}
