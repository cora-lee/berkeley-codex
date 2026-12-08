import type { GridPost } from '../models/GridPost';
import type { CapturedPhoto } from '../models/Photo';
import type { SunsetPhoto } from '../models/Sunset';
import { formatObservedOn, guideFor, photoCredit, photosByDate, photoUrl, shortPlace } from './plantGuide';
import { animalPhotos } from './animalPhotoData';
import { sunsetPhotoSeeds } from './sunsetData';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-11-24" → "Nov 24, 2026"; "2024-10" → "Oct 2024". */
export function formatTakenOn(takenOn: string): string {
  const [year, month, day] = takenOn.split('-');
  if (day) return formatObservedOn(takenOn);
  const name = MONTHS[Number(month) - 1];
  return name && year ? `${name} ${year}` : takenOn;
}

/** A plant's posts in grid order: the user's own photos newest first, then the community's newest first. */
export function plantGridPosts(speciesId: string, captured: CapturedPhoto[]): GridPost[] {
  const own = captured.filter((p) => p.speciesId === speciesId).reverse();
  return [
    ...own.map((photo) => ({
      id: photo.id,
      photoUrl: photo.url,
      credit: `Your photo · ${photo.foundAt}`,
      author: 'You',
      place: photo.foundAt,
      takenOn: photo.takenOn,
      contentNotice: 'none' as const,
    })),
    ...photosByDate(guideFor(speciesId)).map((photo) => ({
      id: photo.id,
      photoUrl: photoUrl(photo, 'medium'),
      credit: photoCredit(photo),
      author: photo.observerName,
      place: shortPlace(photo.place),
      takenOn: photo.observedOn,
      contentNotice: 'none' as const,
    })),
  ];
}

/** An animal's posts in grid order. */
export function animalGridPosts(animalId: string): GridPost[] {
  return animalPhotos(animalId).map((photo) => ({
    id: photo.id,
    photoUrl: photo.mediumUrl,
    credit: photo.credit,
    author: photo.observer,
    place: null,
    takenOn: photo.month,
    contentNotice: photo.contentNotice,
  }));
}

/** The sunset account's posts in grid order: the user's own newest first, then everyone else's. */
export function sunsetGridPosts(own: SunsetPhoto[]): GridPost[] {
  const posts: (SunsetPhoto | (typeof sunsetPhotoSeeds)[number])[] = [...[...own].reverse(), ...sunsetPhotoSeeds];
  return posts.flatMap((p) =>
    p.photo.kind === 'remote'
      ? [
          {
            id: p.id,
            photoUrl: p.photo.url,
            credit: p.photo.credit,
            author: `@${p.authorHandle}`,
            place: p.place,
            takenOn: 'eveningDate' in p ? p.eveningDate : null,
            contentNotice: 'none' as const,
          },
        ]
      : [],
  );
}
