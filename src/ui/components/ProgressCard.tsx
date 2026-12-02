import { HStack, Spacer, Text, VStack } from '../primitives';
import type { CodexProgress } from '../../models/CodexEntry';
import { RaisedSurface } from './RaisedSurface';
import { ProgressBar } from './ProgressBar';

function StatColumn({ value, label }: { value: number; label: string }) {
  return (
    <VStack alignment="leading" spacing="xxs">
      <Text style="title2">{value}</Text>
      <Text style="caption2" tracking="label">
        {label}
      </Text>
    </VStack>
  );
}

export interface ProgressCardProps {
  progress: CodexProgress;
  /** Line under the count, e.g. "23 plants · 8 animals". */
  caption?: string;
}

/** Figma: "Progress card". Species collected out of the campus total, plus post / rare counts. */
export function ProgressCard({ progress, caption = 'species collected' }: ProgressCardProps) {
  return (
    <RaisedSurface cornerRadius="l" padding={{ horizontal: 'l', top: 's', bottom: 'l' }} frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="s" frame={{ maxWidth: 'infinity' }}>
        <HStack alignment="top" frame={{ maxWidth: 'infinity' }}>
          <VStack alignment="leading" spacing="xxs">
            <HStack alignment="lastTextBaseline" spacing="s">
              <Text style="largeTitle">{progress.collectedCount}</Text>
              <Text style="callout">/ {progress.totalCount}</Text>
            </HStack>
            <Text style="caption2" tracking="label">
              {caption}
            </Text>
          </VStack>
          <Spacer />
          <HStack alignment="top" spacing="huge" padding={{ top: 's', trailing: 'l' }}>
            <StatColumn value={progress.postCount} label="posts" />
            <StatColumn value={progress.rareCount} label="rare" />
          </HStack>
        </HStack>
        <ProgressBar value={progress.fraction} />
      </VStack>
    </RaisedSurface>
  );
}
