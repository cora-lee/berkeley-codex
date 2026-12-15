import { Image, Text, ZStack } from '../primitives';
import type { ColorToken } from '../tokens';
import { spring } from '../motion';
import type { QuestPinState } from '../../models/IllustratedMap';

export interface QuestTrailPinProps {
  number: number;
  state: QuestPinState;
  /** `ink` for the Figma dots; a badge colour for the stitched route. */
  tint: ColorToken;
  /** "Spot 3, Wickson Natural Area, next" */
  accessibilityLabel: string;
  onTap?: () => void;
}

/**
 * EXPLORATION: a spot along a quest route, in the Figma map's dot style ("map / dot / plant"): a paper disc with an
 * ink ring and its number while it's ahead, solid ink with a check once photographed, and bigger, breathing, for the
 * next one. Swift: the content of a MapKit `Annotation`; the breathing ring is a `.phaseAnimator` on a spring.
 */
export function QuestTrailPin({ number, state, tint, accessibilityLabel, onTap }: QuestTrailPinProps) {
  const isNext = state === 'next';
  const size = isNext ? 'questTrailPinNext' : 'questTrailPin';
  return (
    <ZStack frame={{ width: 'questTrailPinNext', height: 'questTrailPinNext' }} onTap={onTap} accessibilityLabel={accessibilityLabel}>
      {isNext && (
        <ZStack
          frame={{ width: 'questTrailPinNext', height: 'questTrailPinNext' }}
          cornerRadius="full"
          stroke={{ color: tint, width: 'emphasis' }}
          initial={{ scale: 1, opacity: 0.7 }}
          animate={{ scale: 1.55, opacity: 0 }}
          transition={{ ...spring('gentle'), repeat: Infinity, repeatDelay: 0.4 }}
        />
      )}
      <ZStack
        frame={{ width: size, height: size }}
        cornerRadius="full"
        background={state === 'ahead' ? 'paper' : tint}
        drawn
        stroke={{ color: state === 'ahead' ? tint : 'paper', width: 'emphasis' }}
        shadow="low"
        initial={false}
        animate={{ scale: 1 }}
        transition={spring('bouncy')}
      >
        {state === 'done' ? (
          <Image name="iconCheck" width="iconSmall" height="iconSmall" foreground="paper" />
        ) : (
          <Text style={isNext ? 'headline' : 'caption'} color={state === 'ahead' ? tint : 'paper'}>
            {number}
          </Text>
        )}
      </ZStack>
    </ZStack>
  );
}
