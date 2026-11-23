import { motion } from 'framer-motion';
import { assets } from '../assets';
import { metrics, radii, strokeWidths } from '../tokens';
import { artFilter, colorVar } from '../theme';
import { spring } from '../motion';

export interface ProgressBarProps {
  /** 0…1 */
  value: number;
}

/** Thin outlined bar with a dithered fill. Figma: "Progress" + "Dither fill". Swift: custom `ProgressViewStyle`. */
export function ProgressBar({ value }: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), 1);
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{
        alignSelf: 'stretch',
        height: metrics.progressBarHeight,
        borderRadius: radii.xs,
        outline: `${strokeWidths.hairline}px solid ${colorVar('primary')}`,
        outlineOffset: -strokeWidths.hairline,
        backgroundColor: colorVar('background'),
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      <motion.div
        initial={false}
        animate={{ width: `${clamped * 100}%` }}
        transition={spring('smooth')}
        style={{
          height: '100%',
          backgroundImage: `url(${assets.ditherFill.src})`,
          backgroundRepeat: 'repeat-x',
          backgroundSize: `${assets.ditherFill.width}px ${assets.ditherFill.height}px`,
          backgroundPosition: 'right center',
          filter: artFilter,
        }}
      />
    </div>
  );
}
