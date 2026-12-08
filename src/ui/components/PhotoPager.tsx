import { useEffect, useRef } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import { useDrag } from '@use-gesture/react';
import { Image, RemoteImage } from '../primitives';
import { metrics } from '../tokens';
import { spring } from '../motion';
import type { PhotoSource } from '../../models/Photo';

export interface PhotoPagerPage {
  id: string;
  photo: PhotoSource;
  /** Accessibility description, e.g. "Sunset by @yiyi_zhang". */
  description: string;
}

export interface PhotoPagerProps {
  pages: PhotoPagerPage[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

/** Share of the width a drag has to travel to turn the page. */
const PAGE_TURN_DISTANCE = 0.22;
/** A quick flick turns the page even when short (px/ms) … */
const FLICK_VELOCITY = 0.4;
/** … as long as it moved at least this far, so a shaky tap doesn't. */
const FLICK_MIN_DISTANCE = 12;
/** Dragging past the first or last photo moves this fraction of the finger, then springs back. */
const EDGE_RESISTANCE = 0.3;

/**
 * Edge-to-edge square photos, swiped one per page, like a multi-photo post.
 * Swift: `TabView(selection: $index) { ForEach(pages) { … }.tag(index) }.tabViewStyle(.page(indexDisplayMode: .never))`
 * with `.aspectRatio(1, contentMode: .fit)`.
 */
export function PhotoPager({ pages, selectedIndex, onSelect }: PhotoPagerProps) {
  const viewport = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);
  const pageWidth = () => viewport.current?.offsetWidth ?? metrics.deviceWidth;

  // Follow the selection, whether it changed by swipe or from outside.
  useEffect(() => {
    const controls = animate(x, -selectedIndex * pageWidth(), spring('pager'));
    return () => controls.stop();
  }, [selectedIndex, pages.length]);

  // Rotation or a resized window: stay on the same photo.
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(() => x.set(-selectedIndex * element.offsetWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, [selectedIndex]);

  const bind = useDrag(
    ({ active, movement: [dx], velocity: [speed] }) => {
      const width = pageWidth();
      const rest = -selectedIndex * width;
      const isPastEdge = (dx > 0 && selectedIndex === 0) || (dx < 0 && selectedIndex === pages.length - 1);
      if (active) {
        x.set(rest + (isPastEdge ? dx * EDGE_RESISTANCE : dx));
        return;
      }
      const isFlick = speed > FLICK_VELOCITY && Math.abs(dx) > FLICK_MIN_DISTANCE;
      const turns = !isPastEdge && (Math.abs(dx) > width * PAGE_TURN_DISTANCE || isFlick);
      const target = turns ? selectedIndex + (dx < 0 ? 1 : -1) : selectedIndex;
      void animate(x, -target * width, spring('pager'));
      if (target !== selectedIndex) onSelect(target);
    },
    { axis: 'x', filterTaps: true },
  );

  return (
    // Web stand-in for the paging TabView: a clipped square viewport and a track of full-width pages slid by the drag.
    <div
      ref={viewport}
      {...bind()}
      style={{ alignSelf: 'stretch', aspectRatio: '1 / 1', overflow: 'hidden', touchAction: 'pan-y', cursor: 'grab' }}
    >
      <motion.div style={{ x, display: 'flex', height: '100%' }}>
        {pages.map((page) => (
          <div key={page.id} style={{ flex: '0 0 100%', display: 'flex', flexDirection: 'column' }}>
            {page.photo.kind === 'asset' ? (
              <Image name={page.photo.name} resizable contentMode="fill" />
            ) : (
              <RemoteImage url={page.photo.url} description={page.description} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} />
            )}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
