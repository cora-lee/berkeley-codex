import { LazyVGrid } from '../primitives';
import type { CollectionStatus } from '../../models/CodexEntry';
import type { AssetName } from '../assets';
import { CodexEntryTile } from './CodexEntryTile';

export interface CodexGridItem {
  id: string;
  /** Species or animal id passed back on tap. */
  targetId: string;
  numberLabel: string;
  status: CollectionStatus;
  art: AssetName;
  /** EXPLORATION: marks tiles that are in season now. */
  isInSeason?: boolean;
}

export interface CodexGridProps {
  items: CodexGridItem[];
  onSelect: (targetId: string) => void;
}

/** Tiles reveal row by row; past the first screenful they all arrive together. */
const STAGGER_STEP = 0.012;
const STAGGER_CAP = 24;

/** Four-column catalog grid. Swift: `LazyVGrid(columns: Array(repeating: .init(.flexible(), spacing: 6), count: 4))`. */
export function CodexGrid({ items, onSelect }: CodexGridProps) {
  return (
    <LazyVGrid columns={4} spacing="xs">
      {items.map((item, index) => (
        <CodexEntryTile
          key={item.id}
          numberLabel={item.numberLabel}
          status={item.status}
          art={item.art}
          appearDelay={Math.min(index, STAGGER_CAP) * STAGGER_STEP}
          isInSeason={item.isInSeason}
          onTap={() => onSelect(item.targetId)}
        />
      ))}
    </LazyVGrid>
  );
}
