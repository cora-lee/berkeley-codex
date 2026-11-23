import { HStack, Spacer, Text, VStack } from '../primitives';
import type { PlantGlyph } from '../../models/Species';
import { PlantAvatar } from './PlantAvatar';
import { IconButton } from './IconButton';

export interface PostHeaderProps {
  glyph: PlantGlyph;
  handle: string;
  subtitle: string;
  onMore: () => void;
}

/** Avatar, species handle, scientific name · location, overflow button. */
export function PostHeader({ glyph, handle, subtitle, onMore }: PostHeaderProps) {
  return (
    <HStack spacing="m" frame={{ maxWidth: 'infinity' }}>
      <PlantAvatar glyph={glyph} />
      <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
        <Text style="subheadline" weight="light" lineLimit={1}>
          @{handle}
        </Text>
        <Text style="caption" lineLimit={1}>
          {subtitle}
        </Text>
      </VStack>
      <Spacer />
      {/* NATIVE: context menu with Share / Report / Hide — see NATIVE_TODO.md */}
      <IconButton icon="iconDots" accessibilityLabel="More" onTap={onMore} />
    </HStack>
  );
}
