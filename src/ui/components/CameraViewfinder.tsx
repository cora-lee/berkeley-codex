import type { MutableRefObject } from 'react';
import { motion } from 'framer-motion';
import { Image, Spacer, Text, VStack, ZStack } from '../primitives';
import type { FocusPoint } from '../../models/Camera';
import { metrics } from '../tokens';
import { spring } from '../motion';
import { useMeasuredSize } from '../geometry';
import { Chip } from './Chip';

export interface CameraViewfinderProps {
  /** The live camera feed attaches here. */
  videoRef: MutableRefObject<HTMLVideoElement | null>;
  isLive: boolean;
  hint: string;
  exposureLabel: string;
  focusPoint: FocusPoint;
  onFocus: (point: FocusPoint) => void;
}

/**
 * Live camera preview with corner brackets and a tap-to-focus ring.
 * Web: the browser camera via getUserMedia; a still photo until it starts or if it is unavailable.
 * NATIVE: AVCaptureVideoPreviewLayer. See NATIVE_TODO.md.
 */
export function CameraViewfinder({ videoRef, isLive, hint, exposureLabel, focusPoint, onFocus }: CameraViewfinderProps) {
  const { ref, size } = useMeasuredSize<HTMLDivElement>();
  const ringOffset = {
    x: (focusPoint.x - 0.5) * size.width,
    y: (focusPoint.y - 0.5) * size.height,
  };

  return (
    <div
      ref={ref}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        onFocus({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
      }}
      style={{ alignSelf: 'stretch', cursor: 'crosshair' }}
    >
      <ZStack
        frame={{ maxWidth: 'infinity', height: 'viewfinderHeight' }}
        cornerRadius="xxxl"
        stroke={{ width: 'hairline' }}
        clipped
      >
        {!isLive && <Image name="photoViewfinder" resizable contentMode="fill" />}
        {/* Always mounted so the stream can attach as soon as permission is granted. */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          aria-label="Camera preview"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: isLive ? 'block' : 'none' }}
        />
        <Image name="vignetteDither" resizable contentMode="fill" allowsHitTesting={false} />
        <Image name="brackets" resizable contentMode="fill" allowsHitTesting={false} />
        <motion.div
          key={`${focusPoint.x}-${focusPoint.y}`}
          initial={{ x: ringOffset.x, y: ringOffset.y, scale: 1.35, opacity: 0.4 }}
          animate={{ x: ringOffset.x, y: ringOffset.y, scale: 1, opacity: 1 }}
          transition={spring('bouncy')}
          style={{ width: metrics.focusRing, height: metrics.focusRing, pointerEvents: 'none' }}
        >
          <Image name="focusRing" resizable contentMode="fit" />
        </motion.div>
        <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ vertical: 'huge' }} allowsHitTesting={false}>
          <Chip title={hint} />
          <Spacer />
          <Text style="caption2" tracking="label" color="overlayText">
            {exposureLabel}
          </Text>
        </VStack>
      </ZStack>
    </div>
  );
}
