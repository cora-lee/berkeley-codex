import { Text, TimelineView, VStack, ZStack } from '../primitives';
import type { QuestTheme } from '../../models/Quest';
import { pixelScene } from '../motion';
import { PixelScene } from './PixelScene';
import { questScenes } from '../questScenes';

export interface QuestTrailEndProps {
  theme: QuestTheme;
  /** "2 more spots to go for the Creek Keeper badge." */
  line: string;
}

/**
 * The end of a quest page: the bottom of the quest's scene (the ground, the animal, the weather) as a little strip,
 * and what's left before the badge.
 * Swift: `PixelScene(…).frame(height: 96, alignment: .bottom).clipShape(RoundedRectangle(…))` in a `TimelineView`,
 * with a `Text` under it.
 */
export function QuestTrailEnd({ theme, line }: QuestTrailEndProps) {
  return (
    <VStack spacing="s" frame={{ maxWidth: 'infinity' }}>
      <ZStack
        alignment="bottom"
        frame={{ maxWidth: 'infinity', height: 'questSceneStripHeight' }}
        cornerRadius="xl"
        stroke={{ color: 'separator', width: 'hairline' }}
        clipped
      >
        <TimelineView framesPerSecond={pixelScene.framesPerSecond}>{(time) => <PixelScene recipe={questScenes[theme]} height="questSceneHeight" time={time} />}</TimelineView>
      </ZStack>
      <Text style="footnote" color="secondary" multilineTextAlignment="center">
        {line}
      </Text>
    </VStack>
  );
}
