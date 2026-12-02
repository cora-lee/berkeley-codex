import { HStack, Image, Text, VStack, ZStack } from '../primitives';
import type { PlantGlyph } from '../../models/Species';
import type { AssetName } from '../assets';
import { PlantAvatar } from './PlantAvatar';

export interface ProfileHeaderProps {
  glyph: PlantGlyph;
  /** The user's own photo; the plant glyph shows when absent. */
  photo?: AssetName;
  handle: string;
  subtitle: string;
}

export function ProfileHeader({ glyph, photo, handle, subtitle }: ProfileHeaderProps) {
  return (
    <HStack spacing="l" frame={{ maxWidth: 'infinity' }}>
      {photo ? (
        <ZStack frame={{ width: 'avatarLarge', height: 'avatarLarge' }} cornerRadius="full" stroke={{ color: 'separator' }} clipped>
          <Image name={photo} resizable contentMode="fill" />
        </ZStack>
      ) : (
        <PlantAvatar glyph={glyph} size="large" />
      )}
      <VStack alignment="leading" spacing="xxs">
        <Text style="headline">@{handle}</Text>
        <Text style="caption">{subtitle}</Text>
      </VStack>
    </HStack>
  );
}
