import { Image, ZStack } from '../primitives';
import { assets } from '../assets';
import { metrics, type MetricToken } from '../tokens';
import { badgeLayers, badgeStyle } from '../badgeStyles';
import type { QuestTheme } from '../../models/Quest';

/** The stitch art fills this much of the patch's width. */
const EMBLEM_FRACTION = 0.56;
/** A badge not earned yet still shows what it will be, faintly, so there's something to work towards. */
const LOCKED_EMBLEM_OPACITY = 0.28;

export interface BadgePatchProps {
  theme: QuestTheme;
  /** Square size of the patch. */
  size: MetricToken;
  /** False draws it undyed, for a badge not earned yet: pale rim, grey thread, the emblem faint. */
  isDyed: boolean;
  /** Read by VoiceOver, e.g. "Creek Keeper badge". Empty when a caption next to it says the same. */
  accessibilityLabel?: string;
}

/**
 * A quest badge as an embroidered patch: a dyed twill rim, a running stitch sewn around it, a cream field,
 * and the quest's stitch art in the middle. Every layer is tinted from tokens, so it follows light and dark mode.
 * Swift: `ZStack { rim.foregroundStyle(tint); field; stitch.foregroundStyle(thread); Image(emblem) }`.
 */
export function BadgePatch({ theme, size, isDyed, accessibilityLabel }: BadgePatchProps) {
  const style = badgeStyle[theme];
  const layers = badgeLayers[style.shape];
  const emblem = assets[style.emblem];
  const emblemScale = (metrics[size] * EMBLEM_FRACTION) / Math.max(emblem.width, emblem.height);
  return (
    <ZStack frame={{ width: size, height: size }} accessibilityLabel={accessibilityLabel}>
      <Image name={layers.rim} width={size} height={size} foreground={isDyed ? style.tint : 'badgeLockedRim'} />
      <Image name={layers.field} width={size} height={size} foreground={isDyed ? 'badgeField' : 'background'} />
      <Image name={layers.stitch} width={size} height={size} foreground={isDyed ? 'badgeThread' : 'badgeLockedThread'} />
      <Image name={style.emblem} scale={emblemScale} opacity={isDyed ? 1 : LOCKED_EMBLEM_OPACITY} />
    </ZStack>
  );
}
