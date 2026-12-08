import { HStack, Image, RemoteImage, Spacer, Text, VStack, ZStack } from '../primitives';
import { RaisedSurface } from './RaisedSurface';

export interface ReportPhotoStripProps {
  photoUrls: string[];
  /** Names each thumbnail for VoiceOver, e.g. "Report photo" → "Report photo 2". */
  photoLabel: string;
  /** False once the report holds as many photos as it can. */
  canAdd: boolean;
  onAdd: () => void;
  onRemove: (index: number) => void;
}

/**
 * Photos attached to a site report or a new event, then a dashed "Add photo" tile.
 * Swift: `HStack(spacing: 6) { ForEach(photos) { thumbnail.overlay(alignment: .topTrailing) { removeButton } }; PhotosPicker { addTile } }`.
 */
export function ReportPhotoStrip({ photoUrls, photoLabel, canAdd, onAdd, onRemove }: ReportPhotoStripProps) {
  return (
    <HStack spacing="xs">
      {photoUrls.map((url, index) => (
        <ZStack key={url} alignment="topTrailing" frame={{ width: 'reportPhotoThumb', height: 'reportPhotoThumb' }}>
          <RemoteImage
            url={url}
            frame={{ width: 'reportPhotoThumb', height: 'reportPhotoThumb' }}
            cornerRadius="s"
            description={`${photoLabel} ${index + 1}`}
          />
          <VStack padding="xxxs">
            <VStack
              frame={{ width: 'reportPhotoRemove', height: 'reportPhotoRemove' }}
              background="primary"
              cornerRadius="full"
              onTap={() => onRemove(index)}
              accessibilityLabel={`Remove photo ${index + 1}`}
            >
              <Spacer />
              <Image name="iconClose" foreground="background" />
              <Spacer />
            </VStack>
          </VStack>
        </ZStack>
      ))}
      {canAdd && (
        <RaisedSurface
          cornerRadius="s"
          dashed
          frame={{ width: 'reportPhotoThumb', height: 'reportPhotoThumb' }}
          onTap={onAdd}
          accessibilityLabel="Add photo"
        >
          <VStack spacing="xxxs" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
            <Spacer />
            <Image name="iconCamera" foreground="secondary" />
            <Text style="caption2" color="secondary" lineLimit={1}>
              Add photo
            </Text>
            <Spacer />
          </VStack>
        </RaisedSurface>
      )}
    </HStack>
  );
}
