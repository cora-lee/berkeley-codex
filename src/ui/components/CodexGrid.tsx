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

/** Six-column catalog grid. Swift: `LazyVGrid(columns: Array(repeating: .init(.flexible(), spacing: 6), count: 6))`. */
export function CodexGrid({ items, onSelect }: CodexGridProps) {
  return (
    <LazyVGrid columns={6} spacing="xs">
      {items.map((item) => (
        <CodexEntryTile
          key={item.id}
          numberLabel={item.numberLabel}
          status={item.status}
          art={item.art}
          onTap={() => onSelect(item.targetId)}
        />
      ))}
    </LazyVGrid>
  );
}
