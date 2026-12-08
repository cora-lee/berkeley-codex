import { Text, VStack } from '../primitives';
import type { CollectionStatus } from '../../models/CodexEntry';
import type { AssetName } from '../assets';
import { CodexEntryTile } from './CodexEntryTile';

export interface OutNowTileProps {
  title: string;
  /** e.g. "Just blooming", "After rain". */
  caption: string;
  numberLabel: string;
  /** Undiscovered shows the dashed "?" tile, the same as in the codex. */
  status: CollectionStatus;
  art: AssetName;
  onTap: () => void;
}

/**
 * EXPLORATION: one thing that is out on campus now, drawn as its codex tile with a two-line label.
 * Swift: a `Button` wrapping `CodexEntryTile` and a `VStack` of two `Text`s, `.frame(width: Metrics.outNowTileWidth)`.
 */
export function OutNowTile({ title, caption, numberLabel, status, art, onTap }: OutNowTileProps) {
  return (
    <VStack spacing="xxs" frame={{ width: 'outNowTileWidth' }}>
      <CodexEntryTile numberLabel={numberLabel} status={status} art={art} onTap={onTap} />
      <VStack frame={{ maxWidth: 'infinity' }}>
        <Text style="caption2" weight="semibold" lineLimit={1} multilineTextAlignment="center">
          {title}
        </Text>
        <Text style="caption2" color="secondary" lineLimit={1} multilineTextAlignment="center">
          {caption}
        </Text>
      </VStack>
    </VStack>
  );
}
