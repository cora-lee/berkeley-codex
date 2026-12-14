import { Spacer, TimelineView, VStack } from '../primitives';
import type { QuestTheme } from '../../models/Quest';
import { floatLift } from '../../logic/sceneMotion';
import { pixelScene, spring } from '../motion';
import { metrics } from '../tokens';
import { BadgePatch } from './BadgePatch';
import { QuestScene } from './QuestScene';

export interface QuestHeroProps {
  theme: QuestTheme;
  /** "Creek Keeper badge. Earned Oct 18, 2026" */
  badgeAccessibilityLabel: string;
  onBadgeTap: () => void;
}

/**
 * The top of a quest's page: the quest's little pixel world, animated, with the badge you're working towards floating
 * in the middle of it. Tap the badge to see it up close.
 * Swift: `TimelineView(.periodic(…)) { context in QuestScene(theme:, date: context.date) { BadgePatch(…).offset(y:) } }`
 * in a `RoundedRectangle` clip, the badge a `Button`.
 */
export function QuestHero({ theme, badgeAccessibilityLabel, onBadgeTap }: QuestHeroProps) {
  return (
    <VStack frame={{ maxWidth: 'infinity' }} cornerRadius="xxl" stroke={{ color: 'separator', width: 'hairline' }} clipped>
      <TimelineView framesPerSecond={pixelScene.framesPerSecond}>
        {(time) => (
          <QuestScene theme={theme} time={time}>
            {/* Centred in the sky, clear of the hills. */}
            <VStack spacing="none" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ bottom: 'xxl' }}>
              <Spacer />
              <VStack
                onTap={onBadgeTap}
                accessibilityLabel={badgeAccessibilityLabel}
                whileTap={{ scale: 0.94 }}
                transition={spring('snappy')}
                style={{ y: -floatLift(pixelScene.loops.float, time) * metrics.scenePixel }}
              >
                <BadgePatch theme={theme} size="badgeHero" isDyed />
              </VStack>
              <Spacer />
            </VStack>
          </QuestScene>
        )}
      </TimelineView>
    </VStack>
  );
}
