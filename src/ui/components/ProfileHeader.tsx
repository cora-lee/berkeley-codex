import { HStack, Text, VStack } from '../primitives';
import type { PlantGlyph } from '../../models/Species';
import { PlantAvatar } from './PlantAvatar';

export interface ProfileHeaderProps {
  glyph: PlantGlyph;
  handle: string;
  subtitle: string;
}

export function ProfileHeader({ glyph, handle, subtitle }: ProfileHeaderProps) {
  return (
    <HStack spacing="l" frame={{ maxWidth: 'infinity' }}>
      <PlantAvatar glyph={glyph} size="large" />
      <VStack alignment="leading" spacing="xxs">
        <Text style="headline">@{handle}</Text>
        <Text style="caption">{subtitle}</Text>
      </VStack>
    </HStack>
  );
}
