import { RemoteImage, Text, VStack, ZStack } from '../primitives';

export interface SeasonPhotoTileProps {
  /** e.g. "SPRING · MAR–MAY" */
  season: string;
  photoUrl: string | null;
  /** e.g. "May 31, 2026 · Oakland" */
  caption: string;
  credit: string | null;
}

/** One season of the "through the seasons" grid. Shows an empty frame when nobody has photographed it then. */
export function SeasonPhotoTile({ season, photoUrl, caption, credit }: SeasonPhotoTileProps) {
  return (
    <VStack alignment="leading" spacing="xxs" frame={{ maxWidth: 'infinity' }}>
      <Text style="caption2" tracking="label" color="accent" weight="regular">
        {season}
      </Text>
      {photoUrl ? (
        <RemoteImage url={photoUrl} aspectRatio={1} cornerRadius="m" stroke={{ width: 'hairline' }} description={caption} />
      ) : (
        <ZStack frame={{ maxWidth: 'infinity' }} style={{ aspectRatio: '1' }} cornerRadius="m" stroke={{ color: 'separator', dashed: true }}>
          <Text style="caption2" color="secondary" multilineTextAlignment="center">
            NO PHOTO YET
          </Text>
        </ZStack>
      )}
      <Text style="caption2" lineLimit={1} frame={{ maxWidth: 'infinity' }}>
        {caption}
      </Text>
      {credit && (
        <Text style="caption2" color="secondary" lineLimit={1} frame={{ maxWidth: 'infinity' }}>
          {credit}
        </Text>
      )}
    </VStack>
  );
}
