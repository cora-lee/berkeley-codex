import { HStack, Text, VStack } from '../primitives';
import type { ColorToken } from '../tokens';

/** Swift: `enum PlantStatusTone { case invasive, native, introduced }` */
export type PlantStatusTone = 'invasive' | 'native' | 'introduced';

export interface PlantStatusCardProps {
  tone: PlantStatusTone;
  /** e.g. "INVASIVE · CAL-IPC HIGH" */
  title: string;
  body: string;
  /** What to do about it, shown in bold under the body. */
  action?: string;
  /** e.g. "Source: Cal-IPC Inventory" */
  source?: string;
}

const palette: Record<PlantStatusTone, { tint: ColorToken; fill: ColorToken; mark: string }> = {
  invasive: { tint: 'invasive', fill: 'invasiveBackground', mark: '!' },
  native: { tint: 'botanical', fill: 'botanicalBackground', mark: '✓' },
  introduced: { tint: 'secondary', fill: 'surface', mark: 'i' },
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
      <VStack frame={{ width: 'icon', height: 'icon' }} background={colors.tint} cornerRadius="full">
        <Text style="caption" weight="regular" color="onAccent" frame={{ maxWidth: 'infinity' }} multilineTextAlignment="center">
          {colors.mark}
        </Text>
      </VStack>
      <VStack alignment="leading" spacing="xxs" frame={{ maxWidth: 'infinity' }}>
        <Text style="caption2" tracking="label" weight="regular" color={colors.tint}>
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
