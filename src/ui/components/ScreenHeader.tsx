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
  /** A bare icon button before the trailing action, such as Settings on the profile. */
  secondaryIcon?: AssetName;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

/**
 * Top bar: back arrow or a lowercase hand-lettered title on the leading edge, a drawn outline button on the trailing edge.
 * Swift: `.toolbar { ToolbarItem(placement: .topBarLeading) … }` with a custom title view.
 */
export function ScreenHeader({ title, onBack, actionTitle, onAction, actionIcon, secondaryIcon, secondaryLabel, onSecondary }: ScreenHeaderProps) {
  return (
    <HStack padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }} spacing="m">
      {onBack && <IconButton icon="iconBack" accessibilityLabel="Back" onTap={onBack} />}
      {title && (
        <Text style={onBack ? 'headline' : 'title'} textCase="lowercase" lineLimit={1}>
          {title}
        </Text>
      )}
      <Spacer />
      {secondaryIcon && onSecondary && <IconButton icon={secondaryIcon} accessibilityLabel={secondaryLabel ?? 'More'} onTap={onSecondary} />}
      {actionIcon && onAction ? (
        // Figma "Button / OPEN CAMERA +": a drawn ink outline with the label in the hand.
        <HStack
          spacing="xs"
          padding={{ horizontal: 'l', vertical: 's' }}
          stroke={{ color: 'primary', width: 'regular' }}
          cornerRadius="m"
          onTap={onAction}
          accessibilityLabel={actionTitle ?? 'Action'}
          whileTap={{ scale: 0.94 }}
          transition={spring('snappy')}
        >
          <Image name={actionIcon} foreground="primary" />
          {actionTitle && (
            <Text style="headline" textCase="lowercase">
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
