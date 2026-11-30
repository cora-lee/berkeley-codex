import type { CommunityPhoto, InvasiveRating, InvasiveStatus, PhotoLicense, PlantGuide, Season } from '../models/PlantGuide';
import type { PhotoSource } from '../models/Photo';
import { plantGuides } from './plantGuideData';

export const SEASONS: Season[] = ['spring', 'summer', 'fall', 'winter'];

export function seasonLabel(season: Season): string {
  switch (season) {
    case 'spring':
      return 'SPRING · MAR–MAY';
    case 'summer':
      return 'SUMMER · JUN–AUG';
    case 'fall':
      return 'FALL · SEP–NOV';
    case 'winter':
      return 'WINTER · DEC–FEB';
  }
}

export function seasonOf(date: Date): Season {
  const month = date.getMonth() + 1;
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'fall';
  return 'winter';
}

export function licenseLabel(license: PhotoLicense): string {
  return license === 'cc0' ? 'CC0' : license.toUpperCase().replace('CC-', 'CC ');
}

export type PhotoSize = 'square' | 'small' | 'medium' | 'large';

/** iNaturalist open-data photo URL. */
export function photoUrl(photo: CommunityPhoto, size: PhotoSize): string {
  return `https://inaturalist-open-data.s3.amazonaws.com/photos/${photo.photoId}/${size}.jpg`;
}

/** "© Alan Siegel · CC BY-NC · iNaturalist" — required attribution for every remote photo. */
export function photoCredit(photo: CommunityPhoto): string {
  return `© ${photo.observerName} · ${licenseLabel(photo.license)} · iNaturalist`;
}

export function photoSource(photo: CommunityPhoto, size: PhotoSize): PhotoSource {
  return { kind: 'remote', url: photoUrl(photo, size), credit: photoCredit(photo) };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-11-24" → "Nov 24, 2026" */
export function formatObservedOn(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  if (!year || !month || !day) return iso;
  return `${MONTHS[month - 1] ?? ''} ${day}, ${year}`;
}

/** "2026-11-24" seen on Nov 30 → "6d". */
export function timeAgo(iso: string, now: Date): string {
  const then = new Date(`${iso}T12:00:00`);
  const days = Math.max(0, Math.round((now.getTime() - then.getTime()) / 86_400_000));
  if (days === 0) return 'today';
  if (days < 7) return `${days}d`;
  if (days < 60) return `${Math.round(days / 7)}w`;
  if (days < 730) return `${Math.round(days / 30)}mo`;
  return `${Math.round(days / 365)}y`;
}

/** "Gayley Rd, Berkeley, CA, US" → "Gayley Rd, Berkeley" */
export function shortPlace(place: string): string {
  const parts = place
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p && !/^(CA|US|USA|US-CA|United States|California)$/.test(p) && !/^CA \d{5}$/.test(p));
  return parts.slice(0, 2).join(', ') || 'Berkeley';
}

export function guideFor(speciesId: string): PlantGuide | null {
  const guide = plantGuides.find((g) => g.speciesId === speciesId);
  return guide ? { ...guide, invasive: invasiveStatuses[speciesId] ?? null } : null;
}

/** Newest first. */
export function photosByDate(guide: PlantGuide | null): CommunityPhoto[] {
  return [...(guide?.photos ?? [])].sort((a, b) => b.observedOn.localeCompare(a.observedOn));
}

/** The photo that best shows the plant right now: this season's newest, else the newest overall. */
export function heroPhoto(guide: PlantGuide | null, now: Date): CommunityPhoto | null {
  const sorted = photosByDate(guide);
  return sorted.find((p) => p.season === seasonOf(now)) ?? sorted[0] ?? null;
}

/** One photo per season (the newest), or null where nobody has photographed it in that season yet. */
export function photosBySeason(guide: PlantGuide | null): Record<Season, CommunityPhoto | null> {
  const sorted = photosByDate(guide);
  return {
    spring: sorted.find((p) => p.season === 'spring') ?? null,
    summer: sorted.find((p) => p.season === 'summer') ?? null,
    fall: sorted.find((p) => p.season === 'fall') ?? null,
    winter: sorted.find((p) => p.season === 'winter') ?? null,
  };
}

export function invasiveLabel(rating: InvasiveRating): string {
  switch (rating) {
    case 'high':
      return 'INVASIVE · CAL-IPC HIGH';
    case 'moderate':
      return 'INVASIVE · CAL-IPC MODERATE';
    case 'limited':
      return 'INVASIVE · CAL-IPC LIMITED';
  }
}

/**
 * California Invasive Plant Council (Cal-IPC) Inventory ratings for the campus species that have one.
 * Source: cal-ipc.org plant profiles. Everything else in the catalog is not listed.
 */
export const invasiveStatuses: Record<string, InvasiveStatus> = {
  'species-37': {
    rating: 'high',
    impact: 'Smothers the forest floor and climbs trees, shading out the native plants that insects and birds depend on. Birds spread its berries.',
    action: 'Never plant it. Pin it so campus grounds staff can find the patch.',
  },
  'species-23': {
    rating: 'moderate',
    impact: 'Escapes from landscaping into creeks and wetlands, and cross-breeds with the native California fan palm.',
    action: 'Seedlings pull out easily while small. Pin creekside seedlings.',
  },
  'species-38': {
    rating: 'limited',
    impact: 'Planted widely in the 1800s. Spreads beyond its stands in some coastal areas; its oily litter builds up under the trees.',
    action: 'Leave established groves to campus staff. Pin new seedlings outside the grove.',
  },
  'species-15': {
    rating: 'limited',
    impact: 'Escapes cultivation into stream corridors, mostly in Southern California.',
    action: 'Pin seedlings growing away from planted palms.',
  },
};
