import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useDrag } from '@use-gesture/react';
import { Image, ZStack } from '../primitives';
import { springs } from '../motion';
import { RaisedSurface } from './RaisedSurface';

const MAX_SWAY_DEGREES = 14;
const SWAY_DISTANCE = 120;

/**
 * Login hero: dithered ground + pixel clouds + line-art oak leaf.
 * Drag across the plate to make the leaf sway; it springs back on release.
 */
export function SpecimenPlate() {
  const dragX = useMotionValue(0);
  const settled = useSpring(dragX, {
    stiffness: Math.pow((2 * Math.PI) / springs.gentle.response, 2),
    damping: (4 * Math.PI * springs.gentle.dampingFraction) / springs.gentle.response,
  });
  const rotate = useTransform(settled, [-SWAY_DISTANCE, SWAY_DISTANCE], [-MAX_SWAY_DEGREES, MAX_SWAY_DEGREES]);
  const cloudsX = useTransform(settled, (x) => x * 0.15);

  const bind = useDrag(({ down, movement: [mx] }) => {
    dragX.set(down ? Math.max(-SWAY_DISTANCE, Math.min(SWAY_DISTANCE, mx)) : 0);
  });

  return (
    <RaisedSurface cornerRadius="xxl" frame={{ maxWidth: 'infinity', height: 'specimenPlateHeight' }}>
      <div {...bind()} style={{ touchAction: 'pan-y', alignSelf: 'stretch', flex: '1 1 0', display: 'flex' }}>
        <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
          <Image name="groundDither" resizable contentMode="fill" />
          <Image name="pixelClouds" resizable contentMode="fill" style={{ x: cloudsX }} />
          <motion.div style={{ rotate, transformOrigin: '50% 100%' }}>
            <Image name="illustrationOak" />
          </motion.div>
        </ZStack>
      </div>
    </RaisedSurface>
  );
}
