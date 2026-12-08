import type { SunsetPhoto } from '../models/Sunset';

/** A sunset photo waiting to be posted to an evening. `sunset.ts` gives it a date and a posting time. */
export type SunsetPhotoSeed = Omit<SunsetPhoto, 'eveningDate' | 'minutesFromSunset'>;

type SeedRow = [id: string, photo: string, photographer: string, place: string];

/**
 * Real sunsets and golden hours over Berkeley and the bay, from Unsplash (Unsplash License: free to use, credit
 * appreciated, images hotlinked from images.unsplash.com as Unsplash asks). Each was checked by eye to be a sunset
 * or golden hour. Places are only as specific as the photo shows: the Campanile is named where it is in frame.
 * NATIVE: these become students' own posts, uploaded to the backend.
 */
const rows: SeedRow[] = [
  ['X9ebJBI4C14', 'photo-1720557685843-ae2831114ec7', 'Yiyi Zhang', 'Campanile, looking west'],
  ['r6iybrSAsFQ', 'photo-1657200560152-1b7492f2ffe8', 'Dinakar Tumu', 'Above campus'],
  ['85OqWgr6HPA', 'photo-1729017536532-b1e60a0214f7', 'Jaskirat Billing', 'On a campus lawn'],
  ['tg9e8bvep1U', 'photo-1584684291547-e12517246830', 'Giorgio Trovato', 'Berkeley Hills'],
  ['BwMresziH64', 'photo-1694421642185-0212c4649ce7', 'Abhi Verma', 'East Bay hills'],
  ['HYjTwDoO-18', 'photo-1745304365641-a4240431758c', 'Wei Liang', 'Bay shoreline'],
  ['2auOD0hM0D0', 'photo-1650388354143-3ba4c71d0397', 'Pancrazio Auteri', 'Near Berkeley'],
  ['S2b0d9IXaHM', 'photo-1590603824408-f9b8caf574c3', 'Giorgio Trovato', 'On the bay'],
  ['MX-Sl1reitk', 'photo-1576404136748-a292ae971cfc', 'Cedric Letsch', 'Across the bay'],
  ['wyNWJ4lXiag', 'photo-1609780671792-188b03d3da69', 'Jimmy Nguyen', 'Bay Area'],
  ['2pbRK_TGh0c', 'photo-1656716705147-7ab83f50e956', 'James A. Molnar', 'Bay ferry'],
];

/** "Yiyi Zhang" → "yiyi_zhang". */
function handleFor(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

export const sunsetPhotoSeeds: SunsetPhotoSeed[] = rows.map(([id, photo, photographer, place]) => ({
  id: `sunset-${id}`,
  authorHandle: handleFor(photographer),
  place,
  photo: {
    kind: 'remote',
    url: `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=900&h=900&q=75`,
    credit: `Photo: ${photographer} · Unsplash`,
  },
}));
