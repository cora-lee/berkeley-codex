import { useMemo } from 'react';
import { calendarDay, demoFeed, FEED_LIMIT } from '../logic/demoTimeline';
import { monthOf } from '../logic/seasonality';
import type { CalendarPhotoContent } from './usePhotoCalendarViewModel';
import { useAppStore } from './AppStore';
import { makePhotoPostRoute } from './useRootViewModel';
import {
  SEASONS,
  guideFor,
  heroPhoto,
  invasiveLabel,
  invasiveStatuses,
  photoCredit,
  photoUrl,
  photosByDate,
  photosBySeason,
  seasonLabel,
} from '../logic/plantGuide';
import { seedSightings } from '../logic/sampleData';
import { formatNativeStatus } from '../logic/codex';
import { hasInvasiveListing, nativeStatusBody, seasonRowLabel, showsGroup, speciesGroupLabel } from '../logic/speciesGroup';
import type { DetailRowData } from '../models/DetailRow';
import type { PlantStatusTone } from '../ui/components/PlantStatusCard';
import type { PillButtonVariant } from '../ui/components/PillButton';

export interface StatusContent {
  tone: PlantStatusTone;
  title: string;
  body: string;
  action?: string;
  source?: string;
}

export interface ProfileStatContent {
  id: string;
  value: string;
  label: string;
}

export interface HighlightContent {
  id: string;
  label: string;
  photoUrl: string | null;
}

export interface GridPhotoContent {
  id: string;
  photoUrl: string;
  /** Read by VoiceOver and shown as the long-press credit. */
  credit: string;
  /** Graphic (predation, a dead or injured animal): the tile stays blurred. */
  isObscured: boolean;
}

const GRID_LIMIT = 30;

/** "California Buckeye" → "california_buckeye" */
function handleFor(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

/**
 * Each plant is shown like an Instagram account: avatar, counts, bio, seasons as highlights, and a photo grid.
 * Swift: `@Observable final class PlantDetailViewModel`.
 */
export function usePlantDetailViewModel(speciesId: string) {
  const { state, dispatch } = useAppStore();
  const species = state.species.find((s) => s.id === speciesId);
  const entry = state.codex.find((e) => e.speciesId === speciesId);
  const isCollected = entry?.status === 'collected';
  // Posts in the feed on the presented date, so every plant someone posted there shows its profile.
  const speciesPosts = demoFeed(state.posts, state.demoTimeline.dayOfYear, FEED_LIMIT)
    .map(({ post }) => post)
    .filter((p) => p.subjectId === speciesId);
  const collectorCount = speciesPosts[0]?.collectedByCount;
  const pinCount = seedSightings.filter((s) => s.speciesId === speciesId).length;
  // Undiscovered species stay hidden unless someone has already posted or pinned them.
  const isRevealed = isCollected || collectorCount !== undefined || pinCount > 0;

  const now = useMemo(() => new Date(), []);
  const guide = guideFor(speciesId);
  const hero = heroPhoto(guide, now);
  const invasive = invasiveStatuses[speciesId] ?? null;
  const photos = photosByDate(guide);

  const status: StatusContent | null = !species
    ? null
    : invasive
      ? {
          tone: 'invasive',
          title: invasiveLabel(invasive.rating),
          body: invasive.impact,
          action: invasive.action,
          source: 'Source: California Invasive Plant Council (Cal-IPC) Inventory',
        }
      : species.nativeStatus === 'introduced'
        ? {
            tone: 'introduced',
            title: hasInvasiveListing(species.group) ? 'Introduced, not invasive' : 'Introduced',
            body: nativeStatusBody(species.group, 'introduced'),
          }
        : {
            tone: 'native',
            title: species.nativeStatus === 'endemic' ? 'California endemic' : 'California native',
            body: nativeStatusBody(species.group, species.nativeStatus),
          };

  const details: DetailRowData[] = species
    ? [
        ...(showsGroup(species.group) ? [{ id: 'group', label: 'Group', value: speciesGroupLabel(species.group) }] : []),
        { id: 'family', label: 'Family', value: species.family },
        { id: 'native', label: 'Native', value: formatNativeStatus(species.nativeStatus) },
        ...(hasInvasiveListing(species.group)
          ? [{ id: 'invasive', label: 'Invasive', value: invasive ? `Yes, Cal-IPC ${invasive.rating}` : 'No, not listed' }]
          : []),
        { id: 'blooms', label: seasonRowLabel(species.group), value: species.blooms },
        { id: 'pins', label: 'On campus', value: pinCount > 0 ? `${pinCount} pinned on the map` : 'No pins yet' },
        { id: 'found', label: 'You found it', value: isCollected && entry ? [entry.foundAt, entry.foundOn].filter(Boolean).join(' · ') : 'Not yet' },
      ]
    : [];

  const statusLine = !species
    ? ''
    : invasive
      ? 'Invasive in California'
      : species.nativeStatus === 'endemic'
        ? 'California endemic'
        : species.nativeStatus === 'native'
          ? 'California native'
          : hasInvasiveListing(species.group)
            ? 'Introduced, not invasive'
            : 'Introduced';

  const bySeason = photosBySeason(guide);
  const highlights: HighlightContent[] = SEASONS.map((season) => {
    const photo = bySeason[season];
    return { id: season, label: seasonLabel(season), photoUrl: photo ? photoUrl(photo, 'small') : null };
  });

  // The user's own photos lead the grid, newest first, ahead of the community's.
  const ownPhotos = state.capturedPhotos.filter((p) => p.speciesId === speciesId).reverse();
  const grid: GridPhotoContent[] = [
    ...ownPhotos.map((photo) => ({ id: photo.id, photoUrl: photo.url, credit: `Your photo · ${photo.foundAt}`, isObscured: false })),
    ...photos.slice(0, GRID_LIMIT).map((photo) => ({
      id: photo.id,
      photoUrl: photoUrl(photo, 'small'),
      credit: photoCredit(photo),
      isObscured: false,
    })),
  ];

  // Every photo, not just the grid's first page, so quiet months still fill in.
  const calendarPhotos: CalendarPhotoContent[] = [
    ...ownPhotos.map((photo) => ({
      id: photo.id,
      photoUrl: photo.url,
      credit: `Your photo · ${photo.foundAt}`,
      isObscured: false,
      month: monthOf(photo.takenOn),
    })),
    ...photos.map((photo) => ({
      id: photo.id,
      photoUrl: photoUrl(photo, 'small'),
      credit: photoCredit(photo),
      isObscured: false,
      month: monthOf(photo.observedOn),
    })),
  ];

  const stats: ProfileStatContent[] = [
    { id: 'posts', value: String(photos.length + ownPhotos.length), label: 'posts' },
    { id: 'collectors', value: String(collectorCount ?? (isCollected ? 1 : 0)), label: 'collected' },
    { id: 'pins', value: String(pinCount), label: 'pins' },
  ];

  return {
    state: {
      species,
      isCollected,
      isRevealed,
      handle: species ? handleFor(speciesPosts[0]?.subjectHandle ?? species.commonName) : '',
      avatarUrl: hero ? photoUrl(hero, 'small') : null,
      stats,
      statusLine,
      statusTone: (invasive ? 'invasive' : species?.nativeStatus === 'introduced' ? 'introduced' : 'native') as PlantStatusTone,
      status,
      details,
      infoSubtitle: species ? `${species.family} · ${seasonRowLabel(species.group)} ${species.blooms}` : '',
      summary: guide?.summary ?? null,
      summarySource: 'Wikipedia via iNaturalist · CC BY-SA',
      highlights,
      grid,
      calendarPhotos,
      /** The presented month, ringed on the calendar tab. */
      currentMonth: calendarDay(state.demoTimeline.dayOfYear).month,
      // "Add photos" leads until the plant is collected, then quiets down.
      addPhotosVariant: (isCollected ? 'secondary' : 'primary') as PillButtonVariant,
    },
    actions: {
      back: () => dispatch({ type: 'pop' }),
      openPhoto: (photoId: string) =>
        dispatch({ type: 'push', route: makePhotoPostRoute({ kind: 'plant', speciesId }, photoId) }),
      enlargeAvatar: () => {
        if (!hero || !species) return;
        dispatch({
          type: 'presentProfilePhoto',
          photo: { url: photoUrl(hero, 'medium'), placeholderUrl: photoUrl(hero, 'small'), description: species.commonName },
        });
      },
      addPhotos: () => dispatch({ type: 'presentCamera', speciesId }),
    },
  };
}
