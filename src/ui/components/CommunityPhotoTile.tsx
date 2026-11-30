import { RemoteImage, Text, VStack } from '../primitives';

export interface CommunityPhotoTileProps {
  photoUrl: string;
  handle: string;
  /** e.g. "Nov 24 · Gayley Rd" */
  caption: string;
  credit: string;
}

/** A photo someone else took of this plant. Swift: a cell in a `LazyVGrid`. */
export function CommunityPhotoTile({ photoUrl, handle, caption, credit }: CommunityPhotoTileProps) {
  return (
    <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
      <RemoteImage url={photoUrl} aspectRatio={1} cornerRadius="s" stroke={{ width: 'hairline' }} description={credit} />
      <Text style="caption2" weight="regular" lineLimit={1} frame={{ maxWidth: 'infinity' }}>
        @{handle}
      </Text>
      <Text style="caption2" color="secondary" lineLimit={1} frame={{ maxWidth: 'infinity' }}>
        {caption}
      </Text>
    </VStack>
  );
}
