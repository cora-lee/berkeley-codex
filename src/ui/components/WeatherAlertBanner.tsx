import { HStack, Text, VStack } from '../primitives';
import type { ColorToken } from '../tokens';

/** Swift: `enum AlertBannerTone { case stayIn, caution, allClear }` */
export type AlertBannerTone = 'stayIn' | 'caution' | 'allClear';

export interface WeatherAlertBannerProps {
  tone: AlertBannerTone;
  /** e.g. "Flash Flood Warning until 6 PM" */
  title: string;
  /** What to do, in a sentence or two. */
  body: string;
  /** Who issued it, e.g. "National Weather Service". */
  source: string;
}

const palette: Record<AlertBannerTone, { tint: ColorToken; fill: ColorToken; mark: string }> = {
  stayIn: { tint: 'alertSevere', fill: 'alertSevereBackground', mark: '!' },
  caution: { tint: 'alertCaution', fill: 'alertCautionBackground', mark: '!' },
  allClear: { tint: 'botanical', fill: 'botanicalBackground', mark: '✓' },
};

/**
 * A weather alert at the top of a screen: what it is, until when, and what to do. Calm by design: the phone's own
 * emergency alert is the alarm; this explains why the app has gone quiet.
 * NATIVE: SF Symbol `exclamationmark.triangle.fill` / `checkmark.circle.fill` for the mark; the source line becomes a
 * `Link` to the alert's `detailsURL`, plus the Apple Weather attribution WeatherKit requires. See NATIVE_TODO.md.
 */
export function WeatherAlertBanner({ tone, title, body, source }: WeatherAlertBannerProps) {
  const colors = palette[tone];
  return (
    <HStack
      alignment="top"
      spacing="m"
      padding="m"
      frame={{ maxWidth: 'infinity' }}
      background={colors.fill}
      cornerRadius="l"
      stroke={{ color: colors.tint, width: tone === 'stayIn' ? 'emphasis' : 'hairline' }}
      accessibilityLabel={`${title}. ${body}`}
    >
      <VStack frame={{ width: 'icon', height: 'icon' }} background={colors.tint} cornerRadius="full">
        <Text style="caption" weight="semibold" color="onAccent" frame={{ maxWidth: 'infinity' }} multilineTextAlignment="center">
          {colors.mark}
        </Text>
      </VStack>
      <VStack alignment="leading" spacing="xxs" frame={{ maxWidth: 'infinity' }}>
        <Text style="subheadline" weight="semibold" color={colors.tint}>
          {title}
        </Text>
        <Text style="footnote">{body}</Text>
        <Text style="caption2" color="secondary">
          {source}
        </Text>
      </VStack>
    </HStack>
  );
}
