import { motion } from 'framer-motion';
import { Image } from '../primitives';
import type { AssetName } from '../assets';
import type { ColorToken } from '../tokens';
import { spring } from '../motion';

export interface IconButtonProps {
  icon: AssetName;
  accessibilityLabel: string;
  tint?: ColorToken;
  onTap: () => void;
}

/** Bare icon button with a springy press. Swift: `Button { } label: { Image(...) }.buttonStyle(.plain)`. */
export function IconButton({ icon, accessibilityLabel, tint = 'primary', onTap }: IconButtonProps) {
  return (
    <motion.button
      type="button"
      aria-label={accessibilityLabel}
      onClick={(e) => {
        e.stopPropagation();
        onTap();
      }}
      whileTap={{ scale: 0.82 }}
      transition={spring('bouncy')}
      style={{ display: 'flex', flexShrink: 0 }}
    >
      <Image name={icon} foreground={tint} />
    </motion.button>
  );
}
