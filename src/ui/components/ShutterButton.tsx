import { motion } from 'framer-motion';
import { Image, ZStack } from '../primitives';
import { spring } from '../motion';

export interface ShutterButtonProps {
  onTap: () => void;
}

/** Figma: "Shutter ring" + "Shutter". */
export function ShutterButton({ onTap }: ShutterButtonProps) {
  return (
    <ZStack frame={{ width: 'shutterRing', height: 'shutterRing' }} onTap={onTap} accessibilityLabel="Take photo">
      <Image name="shutterRing" />
      <motion.div whileTap={{ scale: 0.86 }} transition={spring('snappy')} style={{ display: 'flex' }}>
        <Image name="shutter" />
      </motion.div>
    </ZStack>
  );
}
