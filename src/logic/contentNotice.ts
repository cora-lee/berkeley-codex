import type { ContentNotice } from '../models/ContentNotice';

/** What a covered photo says before it is shown. Swift: `extension ContentNotice { var coverMessage: String? }`. */
export function contentNoticeMessage(notice: ContentNotice): string | null {
  switch (notice) {
    case 'none':
      return null;
    case 'predation':
      return 'This photo shows an animal feeding on its prey.';
    case 'deadAnimal':
      return 'This photo shows a dead animal.';
    case 'injuredAnimal':
      return 'This photo shows an injured animal.';
  }
}

/**
 * What covers a photo right now: nothing if it isn't graphic, if the viewer already chose to see it,
 * or if they turned off Cover graphic photos in Settings.
 */
export function activeCoverMessage(notice: ContentNotice, isRevealed: boolean, coversGraphicPhotos: boolean): string | null {
  if (isRevealed || !coversGraphicPhotos) return null;
  return contentNoticeMessage(notice);
}
