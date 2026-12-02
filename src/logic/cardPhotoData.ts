import type { PhotoSource } from '../models/Photo';

// One research-grade iNaturalist photo per species or animal that has no community photo set yet,
// so every collection card can show a real photo. Creative Commons licences, credited on use.
type Row = [id: string, photoId: number, ext: 'jpg' | 'jpeg', observer: string, license: 'CC BY' | 'CC BY-NC'];

const rows: Row[] = [
  ['species-4', 354868780, 'jpeg', 'Cameron W Barrows', 'CC BY-NC'],
  ['species-9', 510600200, 'jpg', 'Chuangzao', 'CC BY-NC'],
  ['species-13', 45003099, 'jpeg', 'James Maughn', 'CC BY-NC'],
  ['species-17', 81891016, 'jpg', 'Alex Binck', 'CC BY-NC'],
  ['species-20', 129086719, 'jpg', 'Vince Scheidt', 'CC BY-NC'],
  ['species-28', 58948384, 'jpeg', 'Ron Vanderhoff', 'CC BY-NC'],
  ['species-29', 397470381, 'jpg', 'Tom Chester', 'CC BY-NC'],
  ['species-33', 145893957, 'jpeg', 'Diego Alarcón', 'CC BY-NC'],
  ['animal-1', 719494953, 'jpg', 'parkerwilkerson', 'CC BY-NC'],
  ['animal-2', 519523526, 'jpg', 'Steve Bonn', 'CC BY-NC'],
  ['animal-4', 333464816, 'jpg', 'lscarpa', 'CC BY-NC'],
  ['animal-7', 19232661, 'jpg', 'Ken-ichi Ueda', 'CC BY'],
  ['animal-9', 586894796, 'jpg', 'gnarlyshields', 'CC BY-NC'],
  ['animal-11', 360206091, 'jpg', 'Cat Chang', 'CC BY-NC'],
  ['animal-14', 408807127, 'jpg', 'Michael Warner', 'CC BY'],
  ['animal-20', 54439801, 'jpeg', 'Rebecca Tarvin', 'CC BY-NC'],
];

/** Fallback card photo for a species or animal id, or null. */
export function cardPhotoFor(id: string): PhotoSource | null {
  const row = rows.find(([rowId]) => rowId === id);
  if (!row) return null;
  const [, photoId, ext, observer, license] = row;
  return {
    kind: 'remote',
    url: `https://inaturalist-open-data.s3.amazonaws.com/photos/${photoId}/medium.${ext}`,
    credit: `© ${observer} · ${license} · iNaturalist`,
  };
}
