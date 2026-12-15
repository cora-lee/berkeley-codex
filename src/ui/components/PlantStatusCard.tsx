import { HStack, Text, VStack } from '../primitives';
import type { ColorToken } from '../tokens';
import { StatusMark, type StatusMarkSymbol } from './StatusMark';

/** Swift: `enum PlantStatusTone { case invasive, native, introduced }` */
export type PlantStatusTone = 'invasive' | 'native' | 'introduced';

export interface PlantStatusCardProps {
  tone: PlantStatusTone;
  /** e.g. "Invasive · Cal-IPC high" */
  title: string;
  body: string;
  /** What to do about it, shown in bold under the body. */
  action?: string;
  /** e.g. "Source: Cal-IPC Inventory" */
  source?: string;
}

const palette: Record<PlantStatusTone, { tint: ColorToken; fill: ColorToken; mark: StatusMarkSymbol }> = {
  invasive: { tint: 'invasive', fill: 'invasiveBackground', mark: 'exclamation' },
  native: { tint: 'botanical', fill: 'botanicalBackground', mark: 'check' },
  introduced: { tint: 'secondary', fill: 'surface', mark: 'info' },
};

/** Is it native, introduced, or invasive — the first thing a student should know about a plant. */
export function PlantStatusCard({ tone, title, body, action, source }: PlantStatusCardProps) {
  const colors = palette[tone];
  return (
    <HStack
      alignment="top"
      spacing="m"
      padding="m"
      frame={{ maxWidth: 'infinity' }}
      background={colors.fill}
      cornerRadius="l"
      stroke={{ color: colors.tint, width: tone === 'invasive' ? 'emphasis' : 'hairline' }}
    >
      <StatusMark symbol={colors.mark} tint={colors.tint} />
      <VStack alignment="leading" spacing="xxs" frame={{ maxWidth: 'infinity' }}>
        <Text style="subheadline" weight="semibold" color={colors.tint}>
          {title}
        </Text>
        <Text style="footnote">{body}</Text>
        {action && (
          <Text style="footnote" weight="regular">
            {action}
          </Text>
        )}
        {source && (
          <Text style="caption2" color="secondary">
            {source}
          </Text>
        )}
      </VStack>
    </HStack>
  );
}
