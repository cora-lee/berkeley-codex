import { motion, type MotionStyle } from 'framer-motion';
import { assets, type AssetName } from '../assets';
import { metrics, type ColorToken, type MetricToken } from '../tokens';
import { artFilter, colorVar } from '../theme';
import { resolveModifiers, tapProps, useAxis, type MotionModifiers, type ViewModifiers } from './modifiers';

export interface ImageProps extends ViewModifiers, Pick<MotionModifiers, 'animate' | 'initial' | 'transition' | 'style'> {
  name: AssetName;
  /** `.resizable()` — fill the proposed frame instead of using the asset's natural size. */
  resizable?: boolean;
  /** `.aspectRatio(contentMode:)` when resizable; `stretch` is `.resizable()` with no aspect ratio. */
  contentMode?: 'fit' | 'fill' | 'stretch';
  /** Explicit size. Template images are tinted with `foreground`. */
  width?: MetricToken;
  height?: MetricToken;
  /** Uniform scale applied to the natural size (`.scaleEffect` without layout cost is avoided on purpose). */
  scale?: number;
  foreground?: ColorToken;
}

/** SwiftUI `Image("name")`. Template assets render with `.renderingMode(.template)`. */
export function Image({
  name,
  resizable = false,
  contentMode = 'fill',
  width,
  height,
  scale = 1,
  foreground = 'primary',
  initial,
  animate,
  transition,
  style,
  ...modifiers
}: ImageProps) {
  const parentAxis = useAxis();
  const asset = assets[name];
  const size = resizable
    ? { width: width ? metrics[width] : '100%', height: height ? metrics[height] : '100%' }
    : {
        width: width ? metrics[width] : asset.width * scale,
        height: height ? metrics[height] : asset.height * scale,
      };
  const base = {
    ...size,
    flexShrink: 0,
    display: 'block',
    ...resolveModifiers({ ...modifiers, foreground: undefined }, parentAxis),
  };

  if (asset.template) {
    const maskSize = !resizable || contentMode === 'stretch' ? '100% 100%' : contentMode === 'fit' ? 'contain' : 'cover';
    const mask = `url(${asset.src}) center / ${maskSize} no-repeat`;
    return (
      <motion.div
        role="img"
        initial={initial}
        animate={animate}
        transition={transition}
        {...tapProps(modifiers)}
        style={{
          ...base,
          backgroundColor: colorVar(foreground),
          WebkitMask: mask,
          mask,
          ...style,
        } as MotionStyle}
      />
    );
  }

  return (
    <motion.img
      src={asset.src}
      alt=""
      draggable={false}
      initial={initial}
      animate={animate}
      transition={transition}
      {...tapProps(modifiers)}
      style={{
        ...base,
        objectFit: !resizable || contentMode === 'stretch' ? 'fill' : contentMode === 'fit' ? 'contain' : 'cover',
        filter: asset.invertsInDark ? artFilter : undefined,
        ...style,
      } as MotionStyle}
    />
  );
}
