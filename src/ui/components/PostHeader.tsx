import { HStack, Spacer, Text, VStack } from '../primitives';
import type { GlyphArt } from '../glyphs';
import { SubjectAvatar } from './SubjectAvatar';
import { IconButton } from './IconButton';

export interface PostHeaderProps {
  avatar: GlyphArt | null;
  handle: string;
  subtitle: string;
  onOpen?: () => void;
  onMore: () => void;
}

/** Avatar, plant or animal handle and location, overflow button. Tapping the name opens its profile. */
export function PostHeader({ avatar, handle, subtitle, onOpen, onMore }: PostHeaderProps) {
  return (
    <HStack spacing="m" frame={{ maxWidth: 'infinity' }}>
      <SubjectAvatar art={avatar} />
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
