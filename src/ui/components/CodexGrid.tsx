import { LazyVGrid } from '../primitives';
import type { CollectionStatus } from '../../models/CodexEntry';
import type { PlantGlyph } from '../../models/Species';
import { CodexEntryTile } from './CodexEntryTile';

export interface CodexGridItem {
  id: string;
  speciesId: string;
  numberLabel: string;
  status: CollectionStatus;
  glyph: PlantGlyph;
}

export interface CodexGridProps {
  items: CodexGridItem[];
  onSelect: (speciesId: string) => void;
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
          glyph={item.glyph}
          onTap={() => onSelect(item.speciesId)}
        />
      ))}
    </LazyVGrid>
  );
}
