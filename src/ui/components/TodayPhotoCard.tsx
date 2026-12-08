import { RemoteImage, Text, VStack, ZStack } from '../primitives';
import type { SkyCondition } from '../../models/Seasonality';
import { skyTint } from '../skyTints';
import { RaisedSurface } from './RaisedSurface';
import { OutNowTileRow, type OutNowTileData } from './OutNowTileRow';

export interface TodayPhotoCardProps {
  /** e.g. "54° and drizzling · Rainy season". */
  eyebrow: string;
  headline: string;
  /** This season's photo of the lead item; the sky wash shows when there is none. */
  photoUrl: string | null;
  /** Who is in the photo, e.g. "Pictured: Coast Silktassel". It may not be the headline's subject. */
  photoCaption: string | null;
  sky: SkyCondition;
  items: OutNowTileData[];
  onSelect: (targetId: string) => void;
}

/**
 * EXPLORATION (today card, photo-led): the lead item's photo heads the card with the headline over it, so the card
 * looks like the posts below it and sells going outside. Depends on a good photo; text needs the scrim.
 * Swift: `ZStack(alignment: .bottomLeading) { AsyncImage(…); VStack { … }.background(.scrim) }` above the tile row.
 */
export function TodayPhotoCard({ eyebrow, headline, photoUrl, photoCaption, sky, items, onSelect }: TodayPhotoCardProps) {
  return (
    <RaisedSurface cornerRadius="l" padding={{ bottom: 'l' }} frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="m" frame={{ maxWidth: 'infinity' }}>
        <ZStack alignment="bottomLeading" frame={{ maxWidth: 'infinity', height: 'todayHeroHeight' }} background={skyTint[sky]}>
          {photoUrl && <RemoteImage url={photoUrl} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} description={photoCaption ?? ''} />}
          <VStack alignment="leading" spacing="xxs" padding="l" background="scrim" frame={{ maxWidth: 'infinity' }}>
            <Text style="caption2" weight="semibold" color="overlayText" textCase="uppercase">
              {eyebrow}
            </Text>
            <Text style="title3" color="overlayText">
              {headline}
            </Text>
            {photoCaption && (
              <Text style="caption2" color="overlayText" opacity={0.8}>
                {photoCaption}
              </Text>
            )}
          </VStack>
        </ZStack>
        <OutNowTileRow items={items} inset="l" onSelect={onSelect} />
      </VStack>
    </RaisedSurface>
  );
}
