import { HStack, Image, RemoteImage, Text, VStack, ZStack } from '../primitives';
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
          <PillButton title={secondaryTitle} variant="secondary" fullWidth onTap={onSecondary} />
        </HStack>
      </VStack>
    </RaisedSurface>
  );
}
