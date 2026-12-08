import type { PhotoTag, PhotoTagStyle } from '../models/Photo';
import type { Species } from '../models/Species';

/** EXPLORATION: the tag styles, as offered in the component library. The feed uses `fieldMarks`. */
export const photoTagStyles: PhotoTagStyle[] = ['fieldMarks', 'tagButton', 'nameTag'];

export const photoTagStyleNames: Record<PhotoTagStyle, string> = {
  fieldMarks: 'Field marks',
  tagButton: 'Tag button',
  nameTag: 'Name tag',
};

/** Tags joined to their species, dropping any whose species is unknown. Subject first. */
export function resolvePhotoTags(tags: PhotoTag[], species: Species[]): { tag: PhotoTag; species: Species }[] {
  return tags
    .flatMap((tag) => {
      const match = species.find((s) => s.id === tag.speciesId);
      return match ? [{ tag, species: match }] : [];
    })
    .sort((a, b) => (a.tag.role === b.tag.role ? 0 : a.tag.role === 'subject' ? -1 : 1));
}
