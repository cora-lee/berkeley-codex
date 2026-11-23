import { HStack, Spacer, Text } from '../primitives';

export interface SectionHeaderProps {
  title: string;
  actionTitle?: string;
  onAction?: () => void;
}

/** Figma: "CATALOG" / "SORT: NO. ↓". */
export function SectionHeader({ title, actionTitle, onAction }: SectionHeaderProps) {
  return (
    <HStack frame={{ maxWidth: 'infinity' }}>
      <Text style="caption" tracking="title">
        {title}
      </Text>
      <Spacer />
      {actionTitle && (
        <Text style="caption" tracking="button" onTap={onAction} accessibilityLabel={`Change sort, currently ${actionTitle}`}>
          {actionTitle}
        </Text>
      )}
    </HStack>
  );
}
