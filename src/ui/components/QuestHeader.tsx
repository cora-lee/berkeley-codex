import { HStack, Spacer, Text, VStack } from '../primitives';
import { ProgressBar } from './ProgressBar';

export interface QuestHeaderProps {
  /** The badge is yours: the line over the title says when you got it, in the accent colour. */
  isEarned: boolean;
  /** "Prize · Creek Keeper badge", or "Earned Oct 18, 2026". */
  badgeLine: string;
  title: string;
  summary: string;
  /** "Rainy season only", or null for an all-year quest. */
  seasonLine: string | null;
  /** 0…1 */
  progress: number;
  /** "2 of 4 spots" */
  progressLine: string;
}

/**
 * Under the quest's scene: what you'd win, what the quest is, and how far along you are.
 * Swift: `VStack { Text(badgeLine); Text(title); Text(summary); ProgressView(value:) }`.
 */
export function QuestHeader({ isEarned, badgeLine, title, summary, seasonLine, progress, progressLine }: QuestHeaderProps) {
  return (
    <VStack spacing="l" frame={{ maxWidth: 'infinity' }}>
      <VStack spacing="xs" frame={{ maxWidth: 'infinity' }}>
        <Text style="caption" tracking="label" color={isEarned ? 'accent' : 'secondary'}>
          {badgeLine}
        </Text>
        <Text style="title2" multilineTextAlignment="center">
          {title}
        </Text>
        <Text style="body" color="secondary" multilineTextAlignment="center">
          {summary}
        </Text>
        {seasonLine && (
          <Text style="footnote" weight="semibold" color="accent">
            {seasonLine}
          </Text>
        )}
      </VStack>
      <VStack spacing="xs" frame={{ maxWidth: 'infinity' }}>
        <ProgressBar value={progress} />
        <HStack frame={{ maxWidth: 'infinity' }}>
          <Text style="footnote" color="secondary">
            {progressLine}
          </Text>
          <Spacer />
        </HStack>
      </VStack>
    </VStack>
  );
}
