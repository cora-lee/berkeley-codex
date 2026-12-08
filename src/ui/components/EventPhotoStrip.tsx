import { HStack, Image, RemoteImage, ScrollView, Spacer, Text, VStack, ZStack } from '../primitives';
import type { SpacingToken } from '../tokens';
import { RaisedSurface } from './RaisedSurface';
import { PhotoCredit } from './PostPhoto';

export interface EventPhotoStripItem {
  id: string;
  url: string;
  description: string;
  /** Attribution drawn in the corner of a licensed photo, or null. */
  credit: string | null;
}

export interface EventPhotoStripProps {
  photos: EventPhotoStripItem[];
  /** Shows a dashed tile at the end for the host to add more. */
  canAdd: boolean;
  /** Leading / trailing inset of the scrolling content, so the first photo lines up with the text above. */
  inset: SpacingToken;
  onAdd: () => void;
}

/**
 * Photos the host added to promote an event, scrolling sideways, then an "Add photos" tile for the host.
 * Swift: `ScrollView(.horizontal) { LazyHStack { ForEach(photos) { AsyncImage… }; PhotosPicker { addTile } } }.contentMargins(.horizontal, inset)`.
 */
export function EventPhotoStrip({ photos, canAdd, inset, onAdd }: EventPhotoStripProps) {
  const isEmpty = photos.length === 0;
  return (
    <ScrollView axis="horizontal">
      <HStack spacing="xs" padding={{ horizontal: inset }}>
        {photos.map((photo) => (
          <ZStack key={photo.id} alignment="bottomLeading" frame={{ width: 'eventPhotoWidth', height: 'eventPhotoHeight' }} cornerRadius="m" clipped>
            <RemoteImage url={photo.url} frame={{ width: 'eventPhotoWidth', height: 'eventPhotoHeight' }} description={photo.description} />
            {photo.credit && (
              <VStack alignment="leading" padding="xs" frame={{ maxWidth: 'infinity' }} allowsHitTesting={false}>
                <PhotoCredit text={photo.credit} />
              </VStack>
            )}
          </ZStack>
        ))}
        {canAdd && (
          <RaisedSurface
            cornerRadius="m"
            dashed
            frame={{ width: isEmpty ? 'eventPhotoWidth' : 'reportPhotoThumb', height: 'eventPhotoHeight' }}
            onTap={onAdd}
            accessibilityLabel="Add photos to promote this event"
          >
            <VStack spacing="xxs" padding={{ horizontal: 's' }} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
              <Spacer />
              <Image name="iconCamera" foreground="secondary" />
              <Text style="footnote" weight="semibold" color="secondary" multilineTextAlignment="center">
                {isEmpty ? 'Add photos' : 'Add'}
              </Text>
              {isEmpty && (
                <Text style="caption2" color="secondary" multilineTextAlignment="center">
                  Help people picture it
                </Text>
              )}
              <Spacer />
            </VStack>
          </RaisedSurface>
        )}
      </HStack>
    </ScrollView>
  );
}
