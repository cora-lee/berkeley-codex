import { motion } from 'framer-motion';
import { Image, Text, VStack, ZStack } from '../primitives';
import type { PlantGlyph } from '../../models/Species';
import { metrics } from '../tokens';
import { plantArt } from '../glyphs';
import { spring } from '../motion';
import { Chip } from './Chip';

export interface ResultBadgeProps {
  /** Undefined renders an undiscovered "?" badge. */
  glyph?: PlantGlyph;
  topLabel: string;
  topLabelFilled?: boolean;
  bottomLabel: string;
}

/** Dither halo + ring + plant medallion with chips. Figma: "Halo dither", "Result ring", "Result icon". */
export function ResultBadge({ glyph, topLabel, topLabelFilled = true, bottomLabel }: ResultBadgeProps) {
  const art = glyph ? plantArt(glyph, metrics.resultGlyphWidth) : undefined;
  return (
    <ZStack frame={{ width: 'resultHalo', height: 'resultHalo' }}>
      <Image
        name="haloDither"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={spring('gentle')}
      />
      <motion.div initial={{ rotate: -40, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={spring('gentle')} style={{ display: 'flex' }}>
        <Image name="resultRing" />
      </motion.div>
      <ZStack
        frame={{ width: 'resultIcon', height: 'resultIcon' }}
        background="background"
        cornerRadius="full"
        stroke={{ width: 'hairline' }}
        clipped
        initial={{ scale: 0.5 }}
        animate={{ scale: 1 }}
        transition={spring('bouncy')}
      >
        {art ? <Image name={art.name} scale={art.scale} /> : <Text style="largeTitle">?</Text>}
      </ZStack>
      <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ vertical: 'xxl' }}>
        <Chip title={topLabel} variant={topLabelFilled ? 'filled' : 'outline'} />
        <VStack frame={{ maxHeight: 'infinity' }} />
        <Chip title={bottomLabel} />
      </VStack>
    </ZStack>
  );
}
