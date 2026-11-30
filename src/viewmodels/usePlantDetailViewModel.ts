import { useMemo } from 'react';
import { useAppStore } from './AppStore';
import { formatCodexTag, formatNativeStatus } from '../logic/codex';
import {
  SEASONS,
  formatObservedOn,
  guideFor,
  heroPhoto,
  invasiveLabel,
  invasiveStatuses,
  photoCredit,
  photoSource,
  photoUrl,
  photosByDate,
  photosBySeason,
  seasonLabel,
  shortPlace,
} from '../logic/plantGuide';
import { seedSightings } from '../logic/sampleData';
import type { DetailRowData } from '../models/DetailRow';
import type { PhotoSource } from '../models/Photo';
import type { PlantStatusTone } from '../ui/components/PlantStatusCard';

export interface StatusContent {
  tone: PlantStatusTone;
  title: string;
  body: string;
  action?: string;
  source?: string;
}

export interface SeasonTileContent {
  id: string;
  label: string;
  photoUrl: string | null;
  caption: string;
  credit: string | null;
}

export interface CommunityTileContent {
  id: string;
  photoUrl: string;
  handle: string;
  caption: string;
  credit: string;
}

const COMMUNITY_LIMIT = 12;

/** Swift: `@Observable final class PlantDetailViewModel`. */
export function usePlantDetailViewModel(speciesId: string) {
  const { state, dispatch } = useAppStore();
  const species = state.species.find((s) => s.id === speciesId);
  const entry = state.codex.find((e) => e.speciesId === speciesId);
  const isCollected = entry?.status === 'collected';
  const collectorCount = state.posts.find((p) => p.speciesId === speciesId)?.collectedByCount;
  const pinCount = seedSightings.filter((s) => s.speciesId === speciesId).length;
  // Undiscovered species stay hidden unless someone has already posted or pinned them.
  const isRevealed = isCollected || collectorCount !== undefined || pinCount > 0;

  const now = useMemo(() => new Date(), []);
  const guide = guideFor(speciesId);
  const hero = heroPhoto(guide, now);
  const invasive = invasiveStatuses[speciesId] ?? null;

  const details: DetailRowData[] = species
    ? [
        { id: 'family', label: 'FAMILY', value: species.family },
        { id: 'native', label: 'NATIVE', value: formatNativeStatus(species.nativeStatus) },
        { id: 'invasive', label: 'INVASIVE', value: invasive ? `Yes — Cal-IPC ${invasive.rating}` : 'No — not listed' },
        { id: 'blooms', label: 'BLOOMS', value: species.blooms },
        { id: 'pins', label: 'ON CAMPUS', value: pinCount > 0 ? `${pinCount} pinned on the map` : 'No pins yet' },
        {
          id: 'found',
          label: 'FOUND',
          value: isCollected && entry ? `${entry.foundAt ?? ''} · ${entry.foundOn ?? ''}` : 'Not yet',
        },
      ]
    : [];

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
            title: 'INTRODUCED · NOT INVASIVE',
            body: 'Brought here from elsewhere and planted. Cal-IPC does not list it as invasive in California.',
          }
        : {
            tone: 'native',
            title: species.nativeStatus === 'endemic' ? 'CALIFORNIA ENDEMIC' : 'CALIFORNIA NATIVE',
            body:
              species.nativeStatus === 'endemic'
                ? 'Grows wild only in California. A good plant to protect and to plant.'
                : 'Grows wild in California. A good plant to protect and to plant.',
          };

  const bySeason = photosBySeason(guide);
  const seasons: SeasonTileContent[] = SEASONS.map((season) => {
    const photo = bySeason[season];
    return {
      id: season,
      label: seasonLabel(season),
      photoUrl: photo ? photoUrl(photo, 'medium') : null,
      caption: photo ? `${formatObservedOn(photo.observedOn)} · ${shortPlace(photo.place).split(',')[0]}` : 'Nobody has shared one',
      credit: photo ? photoCredit(photo) : null,
    };
  });

  const community: CommunityTileContent[] = photosByDate(guide)
    .slice(0, COMMUNITY_LIMIT)
    .map((photo) => ({
      id: photo.id,
      photoUrl: photoUrl(photo, 'small'),
      handle: photo.observerHandle,
      caption: `${formatObservedOn(photo.observedOn).replace(/, \d{4}$/, '')} · ${shortPlace(photo.place).split(',')[0]}`,
      credit: photoCredit(photo),
    }));

  const heroSource: PhotoSource | null = hero ? photoSource(hero, 'large') : null;

  return {
    state: {
      species,
      isCollected,
      isRevealed,
      codexTag: species ? formatCodexTag(species.number) : '',
      statusBadge: isCollected ? 'COLLECTED ✦' : 'NOT COLLECTED',
      eyebrow: collectorCount
        ? `COLLECTED BY ${collectorCount}${species?.isRare ? ' · RARE' : ''}`
        : species?.isRare
          ? 'RARE SPECIES'
          : 'CAMPUS SPECIES',
      hero: heroSource,
      heroCaption: hero ? `${hero.season.toUpperCase()} · ${formatObservedOn(hero.observedOn).replace(/, \d{4}$/, '').toUpperCase()}` : undefined,
      status,
      details,
      summary: guide?.summary ?? null,
      seasons,
      community,
      communityTitle: `PHOTOS FROM THE COMMUNITY · ${guide?.photos.length ?? 0}`,
    },
    actions: {
      back: () => dispatch({ type: 'pop' }),
      openCamera: () => dispatch({ type: 'presentCamera' }),
    },
  };
}
