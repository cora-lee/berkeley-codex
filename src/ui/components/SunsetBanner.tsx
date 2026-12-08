import { HStack, RemoteImage, Text, VStack, ZStack } from '../primitives';

export interface SunsetBannerProps {
  /** A sunset over the bay, behind the text. */
  photoUrl: string;
  /** "Sunset in 12 min", "Sunset until 5:22 pm". */
  title: string;
  /** What to do, in a sentence. */
  body: string;
  actionTitle: string;
  /** Opens the camera, posting to tonight's sunset. */
  onAdd: () => void;
}

/**
 * An invitation at the top of the feed while sunset posting is open: a sunset photo under a dark wash, white text,
 * and a white button that opens the camera. Deliberately unlike `WeatherAlertBanner`, so it never reads as a warning.
 * Swift: `SunsetBanner`, a `ZStack` of `AsyncImage` + scrim + `HStack` with a `Button`, clipped to a rounded rectangle.
 */
export function SunsetBanner({ photoUrl, title, body, actionTitle, onAdd }: SunsetBannerProps) {
  return (
    <ZStack frame={{ maxWidth: 'infinity', height: 'sunsetBannerHeight' }} cornerRadius="l" clipped accessibilityLabel={`${title}. ${body}`}>
      <RemoteImage url={photoUrl} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} />
      <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="scrim" />
      <HStack spacing="m" padding="m" frame={{ maxWidth: 'infinity' }}>
        <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
          <Text style="headline" color="overlayText">
            {title}
          </Text>
          <Text style="footnote" color="overlayText">
            {body}
          </Text>
        </VStack>
        <VStack padding={{ horizontal: 'l', vertical: 's' }} background="overlayText" cornerRadius="full" onTap={onAdd} accessibilityLabel={actionTitle}>
          <Text style="subheadline" weight="semibold" color="overlayInk" lineLimit={1}>
            {actionTitle}
          </Text>
        </VStack>
      </HStack>
    </ZStack>
  );
}
