import { HStack, Image, Text, VStack, ZStack } from '../primitives';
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
  actionTitle: string;
  onAction: () => void;
  onTap: () => void;
}

/** Floating card over the map. Figma: "Nearest card". */
export function NearestPlantCard({ eyebrow, title, subtitle, footnote, glyph, actionTitle, onAction, onTap }: NearestPlantCardProps) {
  const art = plantArt(glyph, 50);
  return (
    <RaisedSurface cornerRadius="l" frame={{ maxWidth: 'infinity' }} onTap={onTap} accessibilityLabel={title}>
      <HStack spacing="m" padding="s" frame={{ maxWidth: 'infinity' }} alignment="top">
        <ZStack
          frame={{ width: 'mapCardArt', height: 'mapCardArt' }}
          background="background"
          cornerRadius="s"
          stroke={{ width: 'hairline' }}
        >
          <Image name={art.name} scale={art.scale} />
        </ZStack>
        <VStack alignment="leading" spacing="xxs" frame={{ maxWidth: 'infinity' }} padding={{ top: 'xxs' }}>
          <Text style="caption2" tracking="label" lineLimit={1}>
            {eyebrow}
          </Text>
          <Text style="callout" weight="light" lineLimit={1}>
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
          <VStack padding={{ top: 'xxs' }}>
            <PillButton title={actionTitle} variant="secondary" onTap={onAction} />
          </VStack>
        </VStack>
      </HStack>
    </RaisedSurface>
  );
}
