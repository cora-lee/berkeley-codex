import type { ReactNode } from 'react';
import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion';
import { useDrag } from '@use-gesture/react';
import { metrics } from '../tokens';
import { colorVar } from '../theme';
import { spring } from '../motion';

const POP_DISTANCE_FRACTION = 0.35;
const POP_VELOCITY = 0.5;

interface Identifiable {
  id: string;
}

export interface NavigationStackProps<R extends Identifiable> {
  root: ReactNode;
  path: R[];
  destination: (route: R) => ReactNode;
  onPop: () => void;
}

const layer = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: colorVar('background'),
} as const;

/**
 * SwiftUI `NavigationStack(path:)` with push/pop springs and the interactive left-edge swipe-back.
 */
export function NavigationStack<R extends Identifiable>({ root, path, destination, onPop }: NavigationStackProps<R>) {
  return (
    <div style={{ position: 'relative', flex: '1 1 0', minHeight: 0, alignSelf: 'stretch', overflow: 'hidden' }}>
      <div style={{ ...layer, zIndex: 0 }}>{root}</div>
      <AnimatePresence initial={false}>
        {path.map((route, index) => (
          <PushedScreen key={route.id} depth={index + 1} isTop={index === path.length - 1} onPop={onPop}>
            {destination(route)}
          </PushedScreen>
        ))}
      </AnimatePresence>
    </div>
  );
}

function PushedScreen({ children, depth, isTop, onPop }: { children: ReactNode; depth: number; isTop: boolean; onPop: () => void }) {
  const x = useMotionValue(0);

  const bind = useDrag(
    ({ down, first, movement: [mx], velocity: [vx], direction: [dx], initial: [ix], currentTarget, cancel, memo }) => {
      const element = currentTarget as HTMLElement;
      const isEdgeSwipe: boolean = first ? ix - element.getBoundingClientRect().left <= metrics.swipeBackEdge : Boolean(memo);
      if (!isTop || !isEdgeSwipe) {
        cancel();
        return false;
      }
      if (down) {
        x.set(Math.max(0, mx));
        return isEdgeSwipe;
      }
      const shouldPop = mx > element.clientWidth * POP_DISTANCE_FRACTION || (vx > POP_VELOCITY && dx > 0);
      if (shouldPop) onPop();
      else animate(x, 0, spring('navigation'));
      return isEdgeSwipe;
    },
    { axis: 'x', filterTaps: true },
  );

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={spring('navigation')}
      style={{ ...layer, x, zIndex: depth, boxShadow: `-1px 0 0 ${colorVar('separator')}` }}
    >
      <div {...bind()} style={{ display: 'flex', flexDirection: 'column', flex: '1 1 0', minHeight: 0, touchAction: 'pan-y' }}>
        {children}
      </div>
    </motion.div>
  );
}
