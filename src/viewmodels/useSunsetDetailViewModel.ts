import { useAppStore } from './AppStore';
import { makePhotoPostRoute } from './useRootViewModel';
import {
  featuredSunset,
  formatReminderTime,
  formatSunsetTime,
  hasPostedOn,
  formatPostingDeadline,
  SUNSET_HANDLE,
  SUNSET_REMINDER_LEAD_MINUTES,
  sunsetContributors,
  sunsetEvening,
} from '../logic/sunset';
import { sunsetPhotoSeeds } from '../logic/sunsetData';
import { MINUTES_IN_DAY } from '../logic/demoTimeline';
import { discouragesOutings } from '../logic/weatherAlert';
import { stitchArt, stitchSunset } from '../ui/glyphs';
import type { PhotoSource } from '../models/Photo';
import type { GridPhotoContent, HighlightContent, ProfileStatContent } from './usePlantDetailViewModel';

const AVATAR_ART_SIZE = 40;
/** Evenings shown as highlight circles, tonight's (or last night's) first. */
const RECENT_EVENINGS = 4;

function photoUrl(photo: PhotoSource): string | null {
  return photo.kind === 'remote' ? photo.url : null;
}

/** "2026-12-05" → "Sat". Built from parts so it stays on the local calendar day. */
function weekdayOf(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year ?? 2026, (month ?? 1) - 1, day ?? 1).toLocaleDateString('en-US', { weekday: 'short' });
}

/**
 * The `sunset` account, shown like Oski's or a plant's: photo, counts, bio, recent evenings, then every photo.
 * Swift: `@Observable final class SunsetDetailViewModel`.
 */
export function useSunsetDetailViewModel() {
  const { state, dispatch } = useAppStore();
  const { dayOfYear, minuteOfDay } = state.demoTimeline;
  const own = state.ownSunsetPhotos;
  const { tonight } = featuredSunset(dayOfYear, minuteOfDay, own);
  const tonightTime = formatSunsetTime(tonight.sunsetTime);
  const closesAt = formatPostingDeadline(tonight.sunsetTime);
  const hasPostedTonight = hasPostedOn(tonight.date, own);
  const isHeld = discouragesOutings(state.campusAlert);
  // The Campanile against the bay stands for the account, as Oski's photo does for Oski.
  const cover = sunsetPhotoSeeds[0];

  // Tonight once it has started, then the evenings before it.
  const firstDay = tonight.phase === 'upcoming' ? dayOfYear - 1 : dayOfYear;
  const highlights: HighlightContent[] = Array.from({ length: RECENT_EVENINGS }, (_, i) => {
    const day = firstDay - i;
    const evening = day === dayOfYear ? tonight : sunsetEvening(day, MINUTES_IN_DAY, own);
    const label = day === dayOfYear ? 'Tonight' : day === dayOfYear - 1 ? 'Last night' : weekdayOf(evening.date);
    const first = evening.photos[0];
    return { id: evening.id, label, photoUrl: first ? photoUrl(first.photo) : null };
  });

  // The student's own posts first, newest first, then everyone else's.
  const grid: GridPhotoContent[] = [...[...own].reverse(), ...sunsetPhotoSeeds].flatMap((p) => {
    const url = photoUrl(p.photo);
    return url && p.photo.kind === 'remote' ? [{ id: p.id, photoUrl: url, credit: p.photo.credit, isObscured: false }] : [];
  });

  const stats: ProfileStatContent[] = [
    { id: 'posts', value: String(grid.length), label: 'posts' },
    { id: 'people', value: String(sunsetContributors(own).length), label: 'people' },
    { id: 'tonight', value: tonightTime, label: 'tonight' },
  ];

  const statusLine = isHeld
    ? 'On hold during the weather alert'
    : tonight.phase === 'live'
      ? `Live now · open until ${closesAt}`
      : tonight.phase === 'upcoming'
        ? `Tonight at ${tonightTime} · reminder at ${formatReminderTime(tonight.sunsetTime)}`
        : 'Tonight’s is over · back tomorrow evening';

  return {
    state: {
      handle: SUNSET_HANDLE,
      name: 'Sunset',
      subtitle: 'Every evening, over the bay',
      statusLine,
      isLive: tonight.phase === 'live' && !isHeld,
      bio: `The sun goes down over the bay every evening, and everyone on campus posts it together. A reminder goes out ${SUNSET_REMINDER_LEAD_MINUTES} minutes before sunset; posting stays open through the afterglow, until the next full hour. One photo each.`,
      avatarUrl: cover ? photoUrl(cover.photo) : null,
      art: stitchArt(stitchSunset, AVATAR_ART_SIZE),
      stats,
      highlights,
      grid,
      photoSource: 'Photos: Unsplash photographers around the Bay Area, Unsplash License',
      /** Only while posting is open: add yours, or a note that you have. */
      primaryTitle: tonight.phase !== 'live' || isHeld ? null : hasPostedTonight ? 'You posted tonight' : 'Add your sunset',
      canPost: tonight.phase === 'live' && !isHeld && !hasPostedTonight,
    },
    actions: {
      back: () => dispatch({ type: 'pop' }),
      openPhoto: (photoId: string) => dispatch({ type: 'push', route: makePhotoPostRoute({ kind: 'sunset' }, photoId) }),
      post: () => dispatch({ type: 'presentCamera', purpose: 'sunset' }),
      enlargeAvatar: () => {
        const url = cover ? photoUrl(cover.photo) : null;
        if (!url) return;
        dispatch({ type: 'presentProfilePhoto', photo: { url, placeholderUrl: url, description: 'Sunset over the bay from the Campanile' } });
      },
    },
  };
}
