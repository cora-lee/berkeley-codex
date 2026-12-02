import { HStack, Spacer, Text } from '../primitives';
import { PillButton } from './PillButton';
import { IconButton } from './IconButton';
import type { AssetName } from '../assets';

export interface ScreenHeaderProps {
  title?: string;
  onBack?: () => void;
  actionTitle?: string;
  onAction?: () => void;
  /** Icon-only action (Instagram's "+" new post). Used instead of `actionTitle` when set. */
  actionIcon?: AssetName;
}

/**
 * Top bar: back chevron or a large title on the leading edge, an icon or button on the trailing edge (Instagram style).
 * Swift: `.toolbar { ToolbarItem(placement: .topBarLeading) … }` with a custom title view.
 */
export function ScreenHeader({ title, onBack, actionTitle, onAction, actionIcon }: ScreenHeaderProps) {
  return (
    <HStack padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }} spacing="m">
      {onBack && <IconButton icon="iconBack" accessibilityLabel="Back" onTap={onBack} />}
      {title && (
        <Text style={onBack ? 'headline' : 'title'} lineLimit={1}>
          {title}
        </Text>
      )}
      <Spacer />
      {actionIcon && onAction ? (
        <IconButton icon={actionIcon} accessibilityLabel={actionTitle ?? 'Action'} onTap={onAction} />
      ) : (
        actionTitle && onAction && <PillButton title={actionTitle} variant="secondary" onTap={onAction} />
      )}
    </HStack>
  );
}
