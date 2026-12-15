import { HStack, Text, VStack } from '../primitives';
import type { QuestTheme } from '../../models/Quest';
import { BadgePatch } from './BadgePatch';
import { PillButton } from './PillButton';
import { RaisedSurface } from './RaisedSurface';

export interface QuestArrivalCardProps {
  theme: QuestTheme;
  /** "You're here · stop 3 of 4" */
  eyebrow: string;
  /** The spot, e.g. "Wickson Natural Area" */
  title: string;
  /** What to photograph, in full: this is the moment it matters. */
  prompt: string;
  /** "1 more after this for the Creek Keeper badge." */
  footnote: string;
  onOpenCamera: () => void;
}

/**
 * EXPLORATION: the card that rises when you walk into a spot's circle. The prompt gets room and the camera is the
 * one big button. Swift: a `View` in `.safeAreaInset(edge: .bottom)`, shown with a spring when the region is entered.
 */
export function QuestArrivalCard({ theme, eyebrow, title, prompt, footnote, onOpenCamera }: QuestArrivalCardProps) {
  return (
    <RaisedSurface cornerRadius="l" elevation="raised" frame={{ maxWidth: 'infinity' }}>
      {/* NATIVE: a success haptic when the spot's region is entered, and a local notification if the app is in the background — see NATIVE_TODO.md */}
      <VStack alignment="leading" spacing="m" padding="l" frame={{ maxWidth: 'infinity' }}>
        <HStack spacing="m" frame={{ maxWidth: 'infinity' }}>
          <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
            <Text style="footnote" color="secondary" lineLimit={1}>
              {eyebrow}
            </Text>
            <Text style="title2" lineLimit={2}>
              {title}
            </Text>
          </VStack>
          <BadgePatch theme={theme} size="badgeSmall" isDyed={false} />
        </HStack>
        <Text style="callout">{prompt}</Text>
        <PillButton title="Open camera +" size="large" fullWidth onTap={onOpenCamera} />
        <Text style="footnote" color="secondary">
          {footnote}
        </Text>
      </VStack>
    </RaisedSurface>
  );
}
