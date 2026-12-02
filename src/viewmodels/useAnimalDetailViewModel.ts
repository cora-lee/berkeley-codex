import { useAppStore } from './AppStore';
import { SEASONS, seasonLabel } from '../logic/plantGuide';
import { animalPhotos } from '../logic/animalPhotoData';
import { seedAnimalSightings } from '../logic/animalData';
import { formatCodexTag } from '../logic/codex';
import { stitchAnimal, type GlyphArt } from '../ui/glyphs';
import { assets } from '../ui/assets';
import type { Season } from '../models/PlantGuide';
import type { GridPhotoContent, HighlightContent, ProfileStatContent } from './usePlantDetailViewModel';

const AVATAR_ART_SIZE = 40;

function seasonOfMonth(month: string): Season {
  const m = Number(month.slice(5, 7));
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'fall';
  return 'winter';
}

/** "Black-tailed Deer" → "black_tailed_deer" */
function handleFor(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

/**
 * An animal shown like an Instagram account, same as plants: avatar, counts, bio, seasons, photo grid.
 * Swift: `@Observable final class AnimalDetailViewModel`.
 */
export function useAnimalDetailViewModel(animalId: string) {
  const { state, dispatch } = useAppStore();
  const animal = state.animals.find((a) => a.id === animalId);
  const entry = state.animalCodex.find((e) => e.animalId === animalId);
  const isCollected = entry?.status === 'collected';
  const photos = animalPhotos(animalId);
  const pinCount = seedAnimalSightings.filter((s) => s.animalId === animalId).length;

  const art: GlyphArt | null = animal?.glyph
    ? {
        name: stitchAnimal[animal.glyph],
        scale: AVATAR_ART_SIZE / Math.max(assets[stitchAnimal[animal.glyph]].width, assets[stitchAnimal[animal.glyph]].height),
      }
    : null;

  const highlights: HighlightContent[] = SEASONS.map((season) => {
    const photo = photos.find((p) => seasonOfMonth(p.month) === season);
    return { id: season, label: seasonLabel(season), photoUrl: photo ? photo.smallUrl : null };
  });

  const grid: GridPhotoContent[] = photos.map((p) => ({ id: p.id, photoUrl: p.smallUrl, credit: p.credit }));

  const stats: ProfileStatContent[] = [
    { id: 'posts', value: String(photos.length), label: 'posts' },
    { id: 'collected', value: isCollected ? '1' : '0', label: 'collected' },
    { id: 'pins', value: String(pinCount), label: 'pins' },
  ];

  return {
    state: {
      animal,
      isCollected,
      handle: animal ? handleFor(animal.commonName) : '',
      numberTag: animal ? formatCodexTag(animal.number) : '',
      avatarUrl: photos[0]?.smallUrl ?? null,
      art,
      stats,
      statusLine: animal?.nativeStatus === 'introduced' ? 'Introduced to California' : 'California native',
      statusTone: (animal?.nativeStatus === 'introduced' ? 'introduced' : 'native') as 'introduced' | 'native',
      highlights,
      grid,
      primaryTitle: isCollected ? 'View card' : 'Find it',
    },
    actions: {
      back: () => dispatch({ type: 'pop' }),
      primary: () =>
        isCollected && animal?.glyph
          ? dispatch({ type: 'presentCard', card: { kingdom: 'animals', id: animalId } })
          : dispatch({ type: 'presentCamera' }),
    },
  };
}
