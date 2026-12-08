import { HStack, ScrollView } from '../primitives';
import type { SeasonalPhase } from '../../models/Seasonality';
import type { SpacingToken } from '../tokens';
import type { GlyphArt } from '../glyphs';
import { OutNowCircle } from './OutNowCircle';

export interface OutNowCircleData {
  id: string;
  targetId: string;
  title: string;
  caption: string;
  phase: SeasonalPhase;
  photoUrl: string | null;
  art: GlyphArt | null;
  isCollected: boolean;
}

export interface OutNowRowProps {
  items: OutNowCircleData[];
  /** Leading / trailing inset of the scrolling content, so the first circle lines up with the text above. */
  inset: SpacingToken;
  onSelect: (targetId: string) => void;
}

/** EXPLORATION: sideways-scrolling row of what is out now. Swift: `ScrollView(.horizontal) { LazyHStack { … } }.contentMargins(.horizontal, inset)`. */
export function OutNowRow({ items, inset, onSelect }: OutNowRowProps) {
  return (
    <ScrollView axis="horizontal">
      <HStack alignment="top" spacing="xs" padding={{ horizontal: inset }}>
        {items.map((item) => (
          <OutNowCircle
            key={item.id}
            title={item.title}
            caption={item.caption}
            phase={item.phase}
            photoUrl={item.photoUrl}
            art={item.art}
            isCollected={item.isCollected}
            onTap={() => onSelect(item.targetId)}
          />
        ))}
      </HStack>
    </ScrollView>
  );
}
