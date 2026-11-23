import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { colorVar } from '../theme';
import { spring } from '../motion';

export interface FullScreenCoverProps {
  isPresented: boolean;
  children: ReactNode;
}

/** SwiftUI `.fullScreenCover(isPresented:)` — slides up over everything, including the tab bar. */
export function FullScreenCover({ isPresented, children }: FullScreenCoverProps) {
  return (
    <AnimatePresence>
      {isPresented && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={spring('presentation')}
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: colorVar('background'),
            zIndex: 10,
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
