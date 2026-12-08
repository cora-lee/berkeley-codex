import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { colorVar } from '../theme';
import { spring } from '../motion';

export interface CardCoverProps {
  isPresented: boolean;
  onDismiss: () => void;
  /** `card` rises and tips forward like a card being held up; `zoom` grows in place, for a photo. */
  entrance?: CardCoverEntrance;
  children: ReactNode;
}

export type CardCoverEntrance = 'card' | 'zoom';

const entrances = {
  card: {
    initial: { scale: 0.86, y: 48, rotateX: 18, opacity: 0 },
    exit: { scale: 0.94, y: 24, opacity: 0 },
  },
  zoom: {
    initial: { scale: 0.3, opacity: 0 },
    exit: { scale: 0.3, opacity: 0 },
  },
} as const;

/**
 * Dimmed overlay that pops a single object up over everything, tab bar included.
 * Swift: `.overlay { if isPresented { Color.black.opacity(…).onTapGesture(perform: dismiss); content.transition(.scale.combined(with: .opacity)) } }`.
 */
export function CardCover({ isPresented, onDismiss, entrance = 'card', children }: CardCoverProps) {
  return (
    <AnimatePresence>
      {isPresented && (
        <motion.div
          key="card-cover"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={spring('smooth')}
          onClick={onDismiss}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 20,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colorVar('cardScrim'),
            backdropFilter: 'blur(6px)',
          }}
        >
          <motion.div
            initial={entrances[entrance].initial}
            animate={{ scale: 1, y: 0, rotateX: 0, opacity: 1, transition: spring('card') }}
            exit={{ ...entrances[entrance].exit, transition: spring('smooth') }}
            onClick={(event) => event.stopPropagation()}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', transformPerspective: 900 }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
