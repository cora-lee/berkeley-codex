import { HStack, ScrollView } from '../primitives';
import type { CollectionStatus } from '../../models/CodexEntry';
import type { AssetName } from '../assets';
import type { SpacingToken } from '../tokens';
import { OutNowTile } from './OutNowTile';

export interface OutNowTileData {
  id: string;
  /** Species or animal id passed back on tap. */
  targetId: string;
  title: string;
  caption: string;
  numberLabel: string;
  status: CollectionStatus;
  art: AssetName;
}

export interface OutNowTileRowProps {
  items: OutNowTileData[];
  /** Leading / trailing inset of the scrolling content, so the first tile lines up with the text above. */
  inset: SpacingToken;
  onSelect: (targetId: string) => void;
}

/** EXPLORATION: sideways-scrolling row of codex tiles for what is out now. Swift: `ScrollView(.horizontal) { LazyHStack { … } }.contentMargins(.horizontal, inset)`. */
export function OutNowTileRow({ items, inset, onSelect }: OutNowTileRowProps) {
  return (
    <ScrollView axis="horizontal">
      <HStack alignment="top" spacing="xs" padding={{ horizontal: inset }}>
        {items.map((item) => (
          <OutNowTile
            key={item.id}
            title={item.title}
            caption={item.caption}
            numberLabel={item.numberLabel}
            status={item.status}
            art={item.art}
            onTap={() => onSelect(item.targetId)}
          />
        ))}
      </HStack>
    </ScrollView>
  );
}
