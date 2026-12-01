import { Image, LazyVGrid, RemoteImage, Text, VStack, ZStack } from '../primitives';
import { stitchPlant } from '../glyphs';
import { spring } from '../motion';

export interface IntroMosaicTile {
  id: string;
  photoUrl: string;
  label: string;
}

export interface IntroMosaicProps {
  /** Eight photos; the codex badge takes the center cell. */
  tiles: IntroMosaicTile[];
}

/**
 * 3×3 grid of real campus plants with the codex badge in the middle. Tiles spring in one after another.
 * Swift: `LazyVGrid` of `AsyncImage`s with `.transition(.scale.combined(with: .opacity))` and staggered springs.
 */
export function IntroMosaic({ tiles }: IntroMosaicProps) {
  const cells = [...tiles.slice(0, 4), null, ...tiles.slice(4, 8)];
  return (
    <LazyVGrid columns={3} spacing="xs">
      {cells.map((tile, index) => (
        <VStack
          key={tile?.id ?? 'badge'}
          frame={{ maxWidth: 'infinity' }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...spring('bouncy'), delay: 0.05 * index }}
        >
          {tile ? (
            <RemoteImage url={tile.photoUrl} aspectRatio={1} cornerRadius="m" stroke={{ width: 'hairline' }} description={tile.label} />
          ) : (
            <ZStack frame={{ maxWidth: 'infinity' }} style={{ aspectRatio: '1' }} background="accent" cornerRadius="m">
              <VStack spacing="xxs">
                <Image name={stitchPlant.sage} />
                <Text style="caption2" tracking="label" color="onAccent">
                  #001
                </Text>
              </VStack>
            </ZStack>
          )}
        </VStack>
      ))}
    </LazyVGrid>
  );
}
