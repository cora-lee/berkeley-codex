import { HStack, Spacer, Text, TimelineView, VStack } from '../primitives';
import type { TodaySky } from '../../models/Seasonality';
import { pixelScene } from '../motion';
import { PillButton } from './PillButton';
import { todayScene } from '../todayScene';
import { PixelScene } from './PixelScene';

export interface TodayConditionsCardProps {
  /** Drives the scene: time of day, weather and season. */
  today: TodaySky;
  /** e.g. "Rainy season until the end of February", or "Sunset in 12 min" while sunset posting is open. */
  season: string;
  /** e.g. "50° and drizzling", or "Post yours before 6 pm". */
  conditions: string;
  /** A button in the scene's corner, e.g. "add yours" for the sunset. Null hides it. */
  actionTitle: string | null;
  onAction: () => void;
}

/**
 * Top of the feed: today on campus as a little animated pixel scene (sky by time of day, the weather as it is, hills
 * by season, an animal that would be out in it), with the season and weather sewn on as a label in the corner.
 * Swift: `TimelineView(.periodic(…)) { PixelScene(recipe: today.scene) { label } }` in a `RoundedRectangle` clip;
 * the label is a `VStack` of two `Text`s on `.background`, the scene `.accessibilityHidden(true)`, and an optional button
 * bottom trailing.
 */
export function TodayConditionsCard({ today, season, conditions, actionTitle, onAction }: TodayConditionsCardProps) {
  return (
    <VStack frame={{ maxWidth: 'infinity' }} cornerRadius="xl" stroke={{ color: 'separator', width: 'hairline' }} clipped>
      <TimelineView framesPerSecond={pixelScene.framesPerSecond}>
        {(time) => (
          <PixelScene recipe={todayScene(today)} height="todaySceneHeight" time={time}>
            <VStack alignment="leading" spacing="none" padding="s" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
              <HStack frame={{ maxWidth: 'infinity' }}>
                <VStack
                  alignment="leading"
                  spacing="xxxs"
                  padding={{ horizontal: 's', vertical: 'xs' }}
                  background="background"
                  cornerRadius="m"
                  stroke={{ color: 'separator', width: 'regular', dashed: true }}
                >
                  <Text style="footnote" weight="semibold" lineLimit={1}>
                    {season}
                  </Text>
                  <Text style="footnote" color="secondary" lineLimit={1}>
                    {conditions}
                  </Text>
                </VStack>
                <Spacer />
              </HStack>
              <Spacer />
              {actionTitle && (
                <HStack frame={{ maxWidth: 'infinity' }}>
                  <Spacer />
                  <PillButton title={actionTitle} onTap={onAction} />
                </HStack>
              )}
            </VStack>
          </PixelScene>
        )}
      </TimelineView>
    </VStack>
  );
}
