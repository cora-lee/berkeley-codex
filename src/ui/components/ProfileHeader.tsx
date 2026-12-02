import { HStack, Spacer, Text, VStack } from '../primitives';
import type { PlantGlyph } from '../../models/Species';
import { PlantAvatar } from './PlantAvatar';

export interface ProfileStat {
  id: string;
  value: string;
  label: string;
}

export interface ProfileHeaderProps {
  glyph: PlantGlyph;
  handle: string;
  stats: ProfileStat[];
}

/** Instagram-style profile row: avatar, then counts. Swift: `ProfileHeader` view. */
export function ProfileHeader({ glyph, handle, stats }: ProfileHeaderProps) {
  return (
    <VStack alignment="leading" spacing="s" frame={{ maxWidth: 'infinity' }}>
      <HStack spacing="l" frame={{ maxWidth: 'infinity' }}>
        <PlantAvatar glyph={glyph} size="large" />
        <Spacer />
        {stats.map((stat) => (
          <VStack key={stat.id} spacing="xxxs" frame={{ width: 'profileStatWidth' }}>
            <Text style="headline">{stat.value}</Text>
            <Text style="subheadline" color="secondary">
              {stat.label}
            </Text>
          </VStack>
        ))}
      </HStack>
      <Text style="headline">@{handle}</Text>
    </VStack>
  );
}
