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
}

export interface CodexGridProps {
  items: CodexGridItem[];
  onSelect: (targetId: string) => void;
}

/** Tiles reveal row by row; past the first screenful they all arrive together. */
const STAGGER_STEP = 0.012;
const STAGGER_CAP = 36;

/** Six-column catalog grid. Swift: `LazyVGrid(columns: Array(repeating: .init(.flexible(), spacing: 6), count: 6))`. */
export function CodexGrid({ items, onSelect }: CodexGridProps) {
  return (
    <LazyVGrid columns={6} spacing="xs">
      {items.map((item, index) => (
        <CodexEntryTile
          key={item.id}
          numberLabel={item.numberLabel}
          status={item.status}
          art={item.art}
          appearDelay={Math.min(index, STAGGER_CAP) * STAGGER_STEP}
          onTap={() => onSelect(item.targetId)}
        />
      ))}
    </LazyVGrid>
  );
}
