import { Text, VStack } from '../primitives';
import { PillButton } from './PillButton';
import { RaisedSurface } from './RaisedSurface';

export interface EmptyStateCardProps {
  message: string;
  actionTitle: string;
  onAction: () => void;
}

/** Dashed card for a list with nothing in it yet, with one way to fill it. Swift: `ContentUnavailableView` with an action. */
export function EmptyStateCard({ message, actionTitle, onAction }: EmptyStateCardProps) {
  return (
    <RaisedSurface cornerRadius="m" dashed frame={{ maxWidth: 'infinity' }}>
      <VStack spacing="s" padding="l" frame={{ maxWidth: 'infinity' }}>
        <Text style="subheadline" color="secondary" multilineTextAlignment="center">
          {message}
        </Text>
        <PillButton title={actionTitle} variant="secondary" onTap={onAction} />
      </VStack>
    </RaisedSurface>
  );
}
