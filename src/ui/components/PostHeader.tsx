import { HStack, Spacer, Text, VStack } from '../primitives';
import type { PlantGlyph } from '../../models/Species';
import { PlantAvatar } from './PlantAvatar';
import { IconButton } from './IconButton';

export interface PostHeaderProps {
  glyph: PlantGlyph;
  handle: string;
  subtitle: string;
  onOpen?: () => void;
  onMore: () => void;
}

/** Avatar, plant handle and location, overflow button. Tapping the name opens the plant's profile. */
export function PostHeader({ glyph, handle, subtitle, onOpen, onMore }: PostHeaderProps) {
  return (
    <HStack spacing="m" frame={{ maxWidth: 'infinity' }}>
      <PlantAvatar glyph={glyph} />
      <VStack alignment="leading" spacing="none" frame={{ maxWidth: 'infinity' }} onTap={onOpen}>
        <Text style="subheadline" weight="semibold" lineLimit={1}>
          {handle}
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
