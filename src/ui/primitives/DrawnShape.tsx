import { useLayoutEffect, useRef, useState } from 'react';
import { radii, strokeWidths } from '../tokens';
import { colorVar } from '../theme';
import { drawnRoundedRectPath } from '../drawnPath';
import type { ViewModifiers } from './modifiers';

/**
 * The hand-drawn outline and fill behind a stack's `stroke` and `drawn` background. It fills its host and measures
 * itself, because the wobble is drawn for the exact size.
 * Swift: `.background(DrawnRoundedRectangle(cornerRadius:).fill(color))` and
 * `.overlay(DrawnRoundedRectangle(cornerRadius:).stroke(color, lineWidth:))`.
 */
export function DrawnShape({ stroke, background, drawn, cornerRadius }: Pick<ViewModifiers, 'stroke' | 'background' | 'drawn' | 'cornerRadius'>) {
  // One measuring box that stays mounted whatever the fill and stroke, so switching a chip between outline and filled
  // never leaves the observer watching a removed element.
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      // offset sizes are the layout size: they ignore scale animations (whileTap) and work for every browser.
      const next = { width: element.offsetWidth, height: element.offsetHeight };
      setSize((current) => (current.width === next.width && current.height === next.height ? current : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const radius = cornerRadius ? radii[cornerRadius] : 0;
  const lineWidth = stroke ? strokeWidths[stroke.width ?? 'hairline'] : 0;
  const fill = drawn && background ? background : null;
  const layer = (zIndex: number) =>
    ({ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none', zIndex }) as const;

  return (
    <>
      <div ref={ref} aria-hidden style={{ ...layer(-1), visibility: 'hidden' }} />
      {fill && (
        <svg aria-hidden style={layer(-1)} viewBox={`0 0 ${size.width} ${size.height}`}>
          {size.width > 0 && <path d={drawnRoundedRectPath(size.width, size.height, radius, 0.5)} fill={colorVar(fill)} />}
        </svg>
      )}
      {stroke && (
        <svg aria-hidden style={layer(1)} viewBox={`0 0 ${size.width} ${size.height}`}>
          {size.width > 0 && (
            <path
              d={drawnRoundedRectPath(size.width, size.height, radius, lineWidth / 2 + 0.5)}
              fill="none"
              stroke={colorVar(stroke.color ?? 'separator')}
              strokeWidth={lineWidth}
              strokeLinejoin="round"
              strokeDasharray={stroke.dashed ? '4 4' : undefined}
            />
          )}
        </svg>
      )}
    </>
  );
}
