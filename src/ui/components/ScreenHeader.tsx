import { HStack, Image, Spacer, Text } from '../primitives';
import { spring } from '../motion';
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
        <HStack
          spacing="xs"
          padding={{ horizontal: 'm', vertical: 's' }}
          background="accent"
          cornerRadius="full"
          onTap={onAction}
          accessibilityLabel={actionTitle ?? 'Action'}
          whileTap={{ scale: 0.94 }}
          transition={spring('snappy')}
        >
          <Image name={actionIcon} foreground="onAccent" />
          {actionTitle && (
            <Text style="subheadline" weight="semibold" color="onAccent">
              {actionTitle}
            </Text>
          )}
        </HStack>
      ) : (
        actionTitle && onAction && <PillButton title={actionTitle} variant="secondary" onTap={onAction} />
      )}
    </HStack>
  );
}
