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
