import { HStack, Spacer, Text, VStack, ZStack } from '../primitives';
import type { AssetName } from '../assets';
import type { ColorToken } from '../tokens';
import { IconButton } from './IconButton';

export interface TitleBarButton {
  icon: AssetName;
  accessibilityLabel: string;
  /** Faded ink for a toggle that is off. */
  tint?: ColorToken;
  onTap: () => void;
}

export interface TitleBarProps {
  title: string;
  leading?: TitleBarButton;
  trailing?: TitleBarButton;
}

/**
 * Figma "identify" / "@coast_live_oak" bars: a small hand-lettered title centred between two bare icon buttons.
 * Swift: `.toolbar { ToolbarItem(placement: .principal) { Text(title) } … }`.
 */
export function TitleBar({ title, leading, trailing }: TitleBarProps) {
  return (
    <ZStack frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'xxl', vertical: 's' }}>
      <Text style="headline" lineLimit={1}>
        {title}
      </Text>
      <HStack frame={{ maxWidth: 'infinity' }}>
        <VStack frame={{ width: 'iconXLarge' }} alignment="leading">
          {leading && <IconButton icon={leading.icon} tint={leading.tint} accessibilityLabel={leading.accessibilityLabel} onTap={leading.onTap} />}
        </VStack>
        <Spacer />
        <VStack frame={{ width: 'iconXLarge' }} alignment="trailing">
          {trailing && <IconButton icon={trailing.icon} tint={trailing.tint} accessibilityLabel={trailing.accessibilityLabel} onTap={trailing.onTap} />}
        </VStack>
      </HStack>
    </ZStack>
  );
}
