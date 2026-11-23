import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Image, Text, VStack, ZStack } from '../primitives';
import type { AssetName } from '../assets';
import { spring } from '../motion';
import { useTapGestures } from '../gestures';
import { Chip } from './Chip';

export interface PostPhotoProps {
  photo: AssetName;
  codexTag: string;
  onOpen: () => void;
  onDoubleTap: () => void;
}

/** Post photo with codex tag. Tap opens the entry; double-tap likes with a heart burst. */
export function PostPhoto({ photo, codexTag, onOpen, onDoubleTap }: PostPhotoProps) {
  const [burst, setBurst] = useState(0);
  const handleTap = useTapGestures({
    onTap: onOpen,
    onDoubleTap: () => {
      setBurst((n) => n + 1);
      // NATIVE: haptic — UIImpactFeedbackGenerator(style: .light) on like
      onDoubleTap();
    },
  });

  return (
    <div onClick={handleTap} style={{ cursor: 'pointer', alignSelf: 'stretch' }}>
      <ZStack
        frame={{ maxWidth: 'infinity', height: 'postPhotoHeight' }}
        cornerRadius="m"
        stroke={{ width: 'hairline' }}
        clipped
      >
        <Image name={photo} resizable contentMode="fill" />
        <AnimatePresence>
          {burst > 0 && (
            <motion.div
              key={burst}
              initial={{ scale: 0.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.4, opacity: 0 }}
              transition={spring('bouncy')}
              onAnimationComplete={() => setBurst(0)}
            >
              <Image name="iconHeartFill" foreground="overlayText" scale={3.2} />
            </motion.div>
          )}
        </AnimatePresence>
        <VStack
          alignment="leading"
          frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
          padding="m"
          allowsHitTesting={false}
        >
          <Chip title={codexTag} />
          <VStack frame={{ maxHeight: 'infinity' }} />
          <Text style="caption2" tracking="label" color="overlayText">
            TAP TO VIEW ENTRY
          </Text>
        </VStack>
      </ZStack>
    </div>
  );
}
