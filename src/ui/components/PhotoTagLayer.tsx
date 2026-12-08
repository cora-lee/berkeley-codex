import { Positioned, PositionedLayer } from '../primitives';
import type { PhotoTag } from '../../models/Photo';
import type { PlantGlyph } from '../../models/Species';
import { glyphTint } from '../glyphs';
import { PhotoTagMarker, type PhotoTagMark } from './PhotoTagMarker';

/** A tag plus the glyph that colours its dot. */
export interface PhotoTagItem {
  tag: PhotoTag;
  glyph: PlantGlyph;
}

export interface PhotoTagLayerProps {
  items: PhotoTagItem[];
  /** How the photo's subject is marked. Nearby plants always get a dot. */
  subjectMark: PhotoTagMark;
  /** Tags whose name capsule is showing. */
  namedTagIds: string[];
  onTapTag: (tag: PhotoTag) => void;
}

/**
 * Every plant tagged on a photo, each at its point.
 * Swift: `PhotoTagLayer`, `.overlay { GeometryReader { ForEach(items) { PhotoTagMarker(…).position(…) } } }`.
 */
export function PhotoTagLayer({ items, subjectMark, namedTagIds, onTapTag }: PhotoTagLayerProps) {
  return (
    <PositionedLayer>
      {items.map(({ tag, glyph }) => {
        const mark: PhotoTagMark = tag.role === 'subject' ? subjectMark : 'dot';
          return (
            <Positioned key={tag.id} x={tag.x} y={tag.y} anchorHeight={mark === 'ring' ? 'photoTagRing' : 'photoTagDot'}>
              <PhotoTagMarker
                name={tag.name}
                mark={mark}
                tint={glyphTint[glyph]}
                showsName={namedTagIds.includes(tag.id)}
                onTap={() => onTapTag(tag)}
              />
            </Positioned>
          );
        })}
    </PositionedLayer>
  );
}
