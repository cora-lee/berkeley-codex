import { Image, RemoteImage, Text, VStack, ZStack } from '../primitives';
import type { SeasonalPhase } from '../../models/Seasonality';
import type { GlyphArt } from '../glyphs';
import { phaseTint } from '../seasonTints';
import { spring } from '../motion';

/** One "out now" story, ready to draw. Swift: `struct OutNowCircleModel: Identifiable`. */
export interface OutNowCircleData {
  id: string;
  targetId: string;
  title: string;
  caption: string;
  phase: SeasonalPhase;
  photoUrl: string | null;
  art: GlyphArt | null;
  isCollected: boolean;
}

export interface OutNowCircleProps {
  title: string;
  /** e.g. "Just blooming", "After rain". */
  caption: string;
  /** Colours the ring. */
  phase: SeasonalPhase;
  /** This season's photo from iNaturalist, when there is one. */
  photoUrl: string | null;
  /** Stitch art when there is no photo, or null for "?". */
  art: GlyphArt | null;
  /** Not in the user's codex yet: the ring is dashed, like an undiscovered tile. */
  isCollected: boolean;
  onTap: () => void;
}

/**
 * EXPLORATION: one thing that is out on campus now, as a story circle. The ring colour is the phase
 * (blooming, fruiting, calling…); a dashed ring means you haven't found it yet.
 * Swift: a `Button` with a `Circle().strokeBorder(phase.tint, style: StrokeStyle(lineWidth: 2, dash: …))` overlay.
 */
export function OutNowCircle({ title, caption, phase, photoUrl, art, isCollected, onTap }: OutNowCircleProps) {
  return (
    <VStack
      spacing="xxs"
      frame={{ width: 'outNowItemWidth' }}
      onTap={onTap}
      accessibilityLabel={`${title}, ${caption}${isCollected ? '' : ', not in your codex yet'}`}
      whileTap={{ scale: 0.94 }}
      transition={spring('snappy')}
    >
      <ZStack
        frame={{ width: 'outNowCircle', height: 'outNowCircle' }}
        cornerRadius="full"
        padding="xxs"
        stroke={{ color: phaseTint[phase], width: 'emphasis', dashed: !isCollected }}
      >
        <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} cornerRadius="full" background="secondaryBackground" clipped>
          {photoUrl ? (
            <RemoteImage url={photoUrl} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} description={title} />
          ) : art ? (
            <Image name={art.name} scale={art.scale} />
          ) : (
            <Text style="title3" color="secondary">
              ?
            </Text>
          )}
        </ZStack>
      </ZStack>
      <VStack frame={{ maxWidth: 'infinity' }}>
        <Text style="caption2" weight="semibold" lineLimit={1} multilineTextAlignment="center">
          {title}
        </Text>
        <Text style="caption2" color="secondary" lineLimit={1} multilineTextAlignment="center">
          {caption}
        </Text>
      </VStack>
    </VStack>
  );
}
