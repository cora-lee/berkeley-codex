import { HStack, Spacer, Text } from '../primitives';
import { PillButton } from './PillButton';
import { IconButton } from './IconButton';

export interface ScreenHeaderProps {
  title?: string;
  onBack?: () => void;
  actionTitle?: string;
  onAction?: () => void;
}

/**
 * Top bar: back chevron or title on the leading edge, a capsule action on the trailing edge.
 * Swift: `.toolbar { ToolbarItem(placement: .topBarLeading) … }` with a custom title view.
 */
export function ScreenHeader({ title, onBack, actionTitle, onAction }: ScreenHeaderProps) {
  return (
    <HStack padding={{ horizontal: 'xxl' }} frame={{ maxWidth: 'infinity' }} spacing="m">
      {onBack && <IconButton icon="iconBack" accessibilityLabel="Back" onTap={onBack} />}
      {title && (
        <Text style="title3" tracking="title" lineLimit={1}>
          {title}
        </Text>
      )}
      <Spacer />
      {actionTitle && onAction && <PillButton title={actionTitle} variant="secondary" onTap={onAction} />}
    </HStack>
  );
}
