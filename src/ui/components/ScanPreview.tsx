import { AnimatePresence, motion } from 'framer-motion';
import { Image, RemoteImage, VStack, ZStack } from '../primitives';
import { metrics, radii, strokeWidths } from '../tokens';
import { colorVar } from '../theme';
import { spring } from '../motion';
import { Chip } from './Chip';

export interface ScanPreviewProps {
  /** 0…1 — drives the scan line position. */
  progress: number;
  isLeafDetected: boolean;
  /** The photo just taken, or null for the sample photo. */
  photoUrl: string | null;
}

/** Captured photo with a dithered scan sweeping down and the leaf detection box. Figma: "Captured photo". */
export function ScanPreview({ progress, isLeafDetected, photoUrl }: ScanPreviewProps) {
  const scanY = progress * metrics.capturedPhotoHeight;
  return (
    <ZStack
      alignment="top"
      frame={{ maxWidth: 'infinity', height: 'capturedPhotoHeight' }}
      cornerRadius="xl"
      stroke={{ color: 'primary', width: 'regular' }}
      clipped
    >
      {photoUrl ? (
        <RemoteImage url={photoUrl} description="Your photo" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} />
      ) : (
        <Image name="photoViewfinder" resizable contentMode="fill" />
      )}

      <motion.div
        initial={false}
        animate={{ height: scanY }}
        transition={spring('smooth')}
        style={{ alignSelf: 'stretch', overflow: 'hidden' }}
      >
        <Image name="scannedPixels" />
      </motion.div>

      <motion.div
        initial={false}
        animate={{ y: scanY - metrics.scanTrail }}
        transition={spring('smooth')}
        style={{ alignSelf: 'stretch', display: 'flex', flexDirection: 'column' }}
      >
        <div style={{ height: metrics.scanTrail, backgroundColor: colorVar('overlayText'), opacity: 0.18 }} />
        <div style={{ height: metrics.scanLine, backgroundColor: colorVar('overlayText') }} />
      </motion.div>

      <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <VStack frame={{ maxHeight: 'infinity' }} />
        <AnimatePresence>
          {isLeafDetected && (
            <motion.div
              initial={{ scale: 1.15, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={spring('bouncy')}
              style={{
                width: metrics.detectionBoxWidth,
                height: metrics.detectionBoxHeight,
                borderRadius: radii.m,
                outline: `${strokeWidths.regular}px dashed ${colorVar('overlayText')}`,
                outlineOffset: -strokeWidths.regular,
                display: 'flex',
              }}
            >
              <VStack alignment="leading" style={{ y: -metrics.detectionChipOffset }}>
                <Chip title="Subject found" variant="filled" size="mini" />
              </VStack>
            </motion.div>
          )}
        </AnimatePresence>
        <VStack frame={{ maxHeight: 'infinity' }} />
      </VStack>
    </ZStack>
  );
}
