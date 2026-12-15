import { HStack, Text, VStack } from '../primitives';
import type { QuestTheme } from '../../models/Quest';
import { BadgePatch } from './BadgePatch';
import { PillButton } from './PillButton';
import { RaisedSurface } from './RaisedSurface';

export interface QuestOfferCardProps {
  theme: QuestTheme;
  /** Whether the badge is yours already: the patch is dyed. */
  isEarned: boolean;
  /** "New quest · Pollinator Pal badge", or "2 of 4 spots" once started. */
  eyebrow: string;
  title: string;
  summary: string;
  /** "4 stops · 1.1 km · about 20 min" */
  routeLine: string;
  /** "Start quest", or "Keep going" once started. */
  primaryTitle: string;
  onPrimary: () => void;
  onDetails: () => void;
}

/**
 * EXPLORATION: floating card over the map for a quest you tapped: the badge it awards, what it is, how long it
 * takes, and the way in. Same footprint as the plant card (Figma "Nearest card").
 * Swift: a `View` in `.safeAreaInset(edge: .bottom)` over the `Map`.
 */
export function QuestOfferCard({ theme, isEarned, eyebrow, title, summary, routeLine, primaryTitle, onPrimary, onDetails }: QuestOfferCardProps) {
  return (
    <RaisedSurface cornerRadius="l" elevation="raised" frame={{ maxWidth: 'infinity' }}>
      <VStack spacing="m" padding="m" frame={{ maxWidth: 'infinity' }}>
        <HStack alignment="top" spacing="m" frame={{ maxWidth: 'infinity' }}>
          <BadgePatch theme={theme} size="badgeSmall" isDyed={isEarned} />
          <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
            <Text style="footnote" color="secondary" lineLimit={1}>
              {eyebrow}
            </Text>
            <Text style="headline" lineLimit={1}>
              {title}
            </Text>
            <Text style="subheadline" color="secondary" lineLimit={2}>
              {summary}
            </Text>
          </VStack>
        </HStack>
        <HStack spacing="s" frame={{ maxWidth: 'infinity' }}>
          <PillButton title={primaryTitle} fullWidth onTap={onPrimary} />
          <PillButton title="Details" variant="secondary" fullWidth onTap={onDetails} />
        </HStack>
        <Text style="footnote" color="secondary" frame={{ maxWidth: 'infinity' }}>
          {routeLine}
        </Text>
      </VStack>
    </RaisedSurface>
  );
}
