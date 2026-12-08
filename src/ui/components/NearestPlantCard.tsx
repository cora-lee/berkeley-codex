import { Divider, HStack, Image, RemoteImage, Spacer, Text, VStack, ZStack } from '../primitives';
import type { GlyphArt } from '../glyphs';
import { PillButton } from './PillButton';
import { RaisedSurface } from './RaisedSurface';

export interface NearestPlantCardProps {
  /** e.g. "NEAREST · 40 M" */
  eyebrow: string;
  title: string;
  subtitle: string;
  /** Who pinned it, e.g. "@bearcub · Memorial Glade · 1h". */
  footnote?: string;
  /** Stitch or dither art, or null to show "?". */
  art: GlyphArt | null;
  /** A real photo once the plant is in the user's codex; until then the dither art keeps it a mystery. */
  photoUrl?: string | null;
  primaryTitle: string;
  onPrimary: () => void;
  secondaryTitle: string;
  onSecondary: () => void;
  /** False greys out the secondary button, e.g. Directions under a weather alert. */
  isSecondaryEnabled?: boolean;
  /** Why the secondary button is off, e.g. "Flash Flood Warning. Directions are off until it ends.", or null. */
  alertNote?: string | null;
  /** An open maintenance request on this plant or animal, e.g. "Dry soil · Wilting · 1d ago", or null if there's none. */
  openRequest?: string | null;
  /** Opens "Is it still there?" for the open request. */
  onViewRequest?: () => void;
  /** Starts a maintenance request about this plant or animal. Without it the row is hidden. */
  onRequestMaintenance?: () => void;
}

/** Floating card over the map. Figma: "Nearest card". */
export function NearestPlantCard({
  eyebrow,
  title,
  subtitle,
  footnote,
  art,
  photoUrl,
  primaryTitle,
  onPrimary,
  secondaryTitle,
  onSecondary,
  isSecondaryEnabled = true,
  alertNote = null,
  openRequest = null,
  onViewRequest,
  onRequestMaintenance,
}: NearestPlantCardProps) {
  return (
    <RaisedSurface cornerRadius="l" elevation="raised" frame={{ maxWidth: 'infinity' }} onTap={onPrimary} accessibilityLabel={title}>
      <VStack spacing="m" padding="m" frame={{ maxWidth: 'infinity' }}>
        <HStack spacing="m" frame={{ maxWidth: 'infinity' }}>
          {photoUrl ? (
            <RemoteImage
              url={photoUrl}
              frame={{ width: 'mapCardPhoto', height: 'mapCardPhoto' }}
              cornerRadius="full"
              description={title}
            />
          ) : (
            <ZStack
              frame={{ width: 'mapCardPhoto', height: 'mapCardPhoto' }}
              background="secondaryBackground"
              cornerRadius="full"
            >
              {art ? (
                <Image name={art.name} scale={art.scale} />
              ) : (
                <Text style="title3" color="secondary">
                  ?
                </Text>
              )}
            </ZStack>
          )}
          <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
            <Text style="footnote" color="secondary" lineLimit={1}>
              {eyebrow}
            </Text>
            <Text style="headline" lineLimit={1}>
              {title}
            </Text>
            <Text style="subheadline" italic color="secondary" lineLimit={1}>
              {subtitle}
            </Text>
            {footnote && (
              <Text style="footnote" color="secondary" lineLimit={1}>
                {footnote}
              </Text>
            )}
          </VStack>
        </HStack>
        <HStack spacing="s" frame={{ maxWidth: 'infinity' }}>
          <PillButton title={primaryTitle} fullWidth onTap={onPrimary} />
          {/* Equal widths, like an HStack of two `.frame(maxWidth: .infinity)` buttons. */}
          <PillButton title={secondaryTitle} variant="secondary" fullWidth isEnabled={isSecondaryEnabled} onTap={onSecondary} />
        </HStack>
        {alertNote && (
          <Text style="footnote" color="alertSevere" frame={{ maxWidth: 'infinity' }}>
            {alertNote}
          </Text>
        )}
        {onRequestMaintenance && (
          <>
            <Divider />
            {openRequest && onViewRequest ? (
              <HStack spacing="s" frame={{ maxWidth: 'infinity' }}>
                <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
                  <Text style="caption2" tracking="label" color="care">
                    Maintenance requested
                  </Text>
                  <Text style="footnote" color="secondary" lineLimit={1}>
                    {openRequest}
                  </Text>
                </VStack>
                <Text style="subheadline" weight="semibold" color="accent" onTap={onViewRequest} accessibilityLabel="Is it still there?">
                  Still there?
                </Text>
              </HStack>
            ) : (
              <HStack spacing="s" frame={{ maxWidth: 'infinity' }}>
                <Text style="footnote" color="secondary" lineLimit={1}>
                  Something wrong here?
                </Text>
                <Spacer />
                <Text style="subheadline" weight="semibold" color="accent" onTap={onRequestMaintenance}>
                  Request maintenance
                </Text>
              </HStack>
            )}
          </>
        )}
      </VStack>
    </RaisedSurface>
  );
}
