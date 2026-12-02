import { LazyVGrid } from '../primitives';
import type { PhotoSource } from '../../models/Photo';
import type { PlantGlyph } from '../../models/Species';
import { CollectionCard } from './CollectionCard';

export interface CodexGridItem {
  id: string;
  speciesId: string;
  name: string;
  photo: PhotoSource | null;
  glyph: PlantGlyph;
  isCollected: boolean;
  isRare: boolean;
}

export interface CodexGridProps {
  items: CodexGridItem[];
  onSelect: (speciesId: string) => void;
}

/** Three-column card grid. Swift: `LazyVGrid(columns: Array(repeating: .init(.flexible(), spacing: 8), count: 3))`. */
export function CodexGrid({ items, onSelect }: CodexGridProps) {
  return (
    <LazyVGrid columns={3} spacing="s">
      {items.map((item) => (
        <CollectionCard
          key={item.id}
          name={item.name}
          photo={item.photo}
          glyph={item.glyph}
          isCollected={item.isCollected}
          isRare={item.isRare}
          onTap={() => onSelect(item.speciesId)}
        />
      ))}
    </LazyVGrid>
  );
}
