import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { colorVar } from '../theme';
import { spring } from '../motion';

export interface CardCoverProps {
  isPresented: boolean;
  onDismiss: () => void;
  children: ReactNode;
}

/**
 * Dimmed overlay that pops a single object up over everything, tab bar included.
 * Swift: `.overlay { if isPresented { Color.black.opacity(…).onTapGesture(perform: dismiss); content.transition(.scale.combined(with: .opacity)) } }`.
 */
export function CardCover({ isPresented, onDismiss, children }: CardCoverProps) {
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
            initial={{ scale: 0.4, y: 160, rotateZ: -8, opacity: 0 }}
            animate={{ scale: 1, y: 0, rotateZ: 0, opacity: 1 }}
            exit={{ scale: 0.6, y: 120, opacity: 0 }}
            transition={spring('bouncy')}
            onClick={(event) => event.stopPropagation()}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
