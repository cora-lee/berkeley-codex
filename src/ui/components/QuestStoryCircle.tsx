import { Image, Positioned, PositionedLayer, Text, TimelineView, VStack, ZStack } from '../primitives';
import type { QuestTheme } from '../../models/Quest';
import { sparkleOpacity } from '../../logic/sceneMotion';
import { badgeStyle } from '../badgeStyles';
import { pixelScene, spring } from '../motion';
import { BadgePatch } from './BadgePatch';

export interface QuestStoryCircleProps {
  /** e.g. "Strawberry Creek" */
  title: string;
  /** e.g. "New quest" or "2 of 4" */
  caption: string;
  theme: QuestTheme;
  /** Not started yet: little pixel sparkles twinkle around the badge, in its colour. */
  isNew: boolean;
  /** Read by VoiceOver, e.g. "Quest: Follow Strawberry Creek, 2 of 4 spots". */
  accessibilityLabel: string;
  onTap: () => void;
}

/**
 * A quest in the feed's stories row: its badge, in full colour, where a story circle would be. The patch shape
 * sets quests apart from the round "out now" stories beside them. Swift: a `Button` in the stories `LazyHStack`.
 */
export function QuestStoryCircle({ title, caption, theme, isNew, accessibilityLabel, onTap }: QuestStoryCircleProps) {
  return (
    <VStack
      spacing="xxs"
      frame={{ width: 'outNowItemWidth' }}
      onTap={onTap}
      accessibilityLabel={accessibilityLabel}
      whileTap={{ scale: 0.94 }}
      transition={spring('snappy')}
    >
      <ZStack frame={{ width: 'outNowCircle', height: 'outNowCircle' }}>
        <BadgePatch theme={theme} size="badgeStory" isDyed />
        {isNew && <NewSparkles theme={theme} />}
      </ZStack>
      <VStack frame={{ maxWidth: 'infinity' }}>
        <Text style="caption2" weight="semibold" lineLimit={1} multilineTextAlignment="center">
          {title}
        </Text>
        <Text style="caption2" color="accent" lineLimit={1} multilineTextAlignment="center">
          {caption}
        </Text>
      </VStack>
    </VStack>
  );
}

/** Where the sparkles sit around the badge (fractions of its frame), how big, and how far out of step they twinkle. */
const SPARKLES = [
  { x: 0.06, y: 0.14, scale: 1, offset: 0 },
  { x: 0.96, y: 0.3, scale: 0.67, offset: 0.35 },
  { x: 0.9, y: 0.94, scale: 1, offset: 0.7 },
];

/**
 * Three pixel sparkles twinkling around a quest nobody has started. Decorative, hidden from VoiceOver.
 * Swift: an `.overlay` of three `Image("scene-sparkle")` in a `TimelineView`, each `.opacity` from the time.
 */
function NewSparkles({ theme }: { theme: QuestTheme }) {
  return (
    <TimelineView framesPerSecond={pixelScene.framesPerSecond}>
      {(time) => (
        <PositionedLayer>
          {SPARKLES.map((s) => (
            <Positioned key={s.offset} x={s.x} y={s.y}>
              <Image
                name="sceneSparkle"
                foreground={badgeStyle[theme].tint}
                scale={s.scale}
                opacity={sparkleOpacity(pixelScene.loops.twinkle, s.offset, time)}
              />
            </Positioned>
          ))}
        </PositionedLayer>
      )}
    </TimelineView>
  );
}
