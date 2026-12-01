import { HStack, Image, RemoteImage, Text, VStack, ZStack } from '../primitives';
import type { PlantGlyph } from '../../models/Species';
import { plantArt } from '../glyphs';
import { PillButton } from './PillButton';
import { RaisedSurface } from './RaisedSurface';

export interface NearestPlantCardProps {
  /** e.g. "NEAREST · 40 M" */
  eyebrow: string;
  title: string;
  subtitle: string;
  /** Who pinned it, e.g. "@bearcub · Memorial Glade · 1h". */
  footnote?: string;
  glyph: PlantGlyph;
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
  glyph,
  photoUrl,
  primaryTitle,
  onPrimary,
  secondaryTitle,
  onSecondary,
}: NearestPlantCardProps) {
  const art = plantArt(glyph, 40);
  return (
    <RaisedSurface cornerRadius="l" frame={{ maxWidth: 'infinity' }} onTap={onPrimary} accessibilityLabel={title}>
      {/* Extra bottom padding leaves room for the buttons' raised shadow. */}
      <VStack spacing="m" padding={{ horizontal: 'm', top: 'm', bottom: 'l' }} frame={{ maxWidth: 'infinity' }}>
        <HStack spacing="m" frame={{ maxWidth: 'infinity' }}>
          {photoUrl ? (
            <RemoteImage
              url={photoUrl}
              frame={{ width: 'mapCardPhoto', height: 'mapCardPhoto' }}
              cornerRadius="s"
              stroke={{ width: 'hairline' }}
              description={title}
            />
          ) : (
            <ZStack
              frame={{ width: 'mapCardPhoto', height: 'mapCardPhoto' }}
              background="surface"
              cornerRadius="s"
              stroke={{ width: 'hairline' }}
            >
              <Image name={art.name} scale={art.scale} />
            </ZStack>
          )}
          <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
            <Text style="caption2" tracking="label" color="accent" lineLimit={1}>
              {eyebrow}
            </Text>
            <Text style="callout" weight="semibold" lineLimit={1}>
              {title}
            </Text>
            <Text style="caption" italic lineLimit={1}>
              {subtitle}
            </Text>
            {footnote && (
              <Text style="caption2" color="secondary" lineLimit={1}>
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
