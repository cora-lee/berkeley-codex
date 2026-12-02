import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HStack, Image, RemoteImage, Spacer, Text, VStack, ZStack } from '../primitives';
import type { PhotoSource } from '../../models/Photo';
import { spring } from '../motion';
import { useTapGestures } from '../gestures';

export interface PostPhotoProps {
  photo: PhotoSource;
  onOpen: () => void;
  onDoubleTap: () => void;
}

/** Edge-to-edge square post photo. Tap opens the plant; double-tap likes with a heart burst. */
export function PostPhoto({ photo, onOpen, onDoubleTap }: PostPhotoProps) {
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
        background="secondaryBackground"
        clipped
      >
        {photo.kind === 'asset' ? (
          <Image name={photo.name} resizable contentMode="fill" />
        ) : (
          <RemoteImage url={photo.url} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} />
        )}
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
          padding="s"
          allowsHitTesting={false}
        >
          <VStack frame={{ maxHeight: 'infinity' }} />
          <HStack frame={{ maxWidth: 'infinity' }} spacing="s" alignment="bottom">
            <Spacer />
            {photo.kind === 'remote' && <PhotoCredit text={photo.credit} />}
          </HStack>
        </VStack>
      </ZStack>
    </div>
  );
}

/** Creative Commons attribution over a photo. Swift: `.overlay(alignment: .bottomTrailing) { Text(credit) }`. */
export function PhotoCredit({ text }: { text: string }) {
  return (
    <VStack padding={{ horizontal: 'xs', vertical: 'xxxs' }} cornerRadius="xs" background="scrim">
      <Text style="caption2" color="overlayText" lineLimit={1}>
        {text}
      </Text>
    </VStack>
  );
}
