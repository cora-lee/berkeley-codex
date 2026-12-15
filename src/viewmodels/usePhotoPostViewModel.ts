import { useAppStore } from './AppStore';
import type { PostProfile } from '../models/Navigation';
import type { GridPost } from '../models/GridPost';
import { animalGridPosts, formatTakenOn, plantGridPosts, sunsetGridPosts } from '../logic/gridPosts';
import { activeCoverMessage } from '../logic/contentNotice';
import { SUNSET_HANDLE } from '../logic/sunset';
import { plantArt, stitchAnimal, stitchArt, stitchSunset, type GlyphArt } from '../ui/glyphs';

/** Width of the art inside a post's avatar circle, as in the feed. */
const PLANT_AVATAR_ART_WIDTH = 16;
const ANIMAL_AVATAR_ART_WIDTH = 24;

/** "Coast Live Oak" → "coast_live_oak", as on the profile it was opened from. */
function handleFor(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

/** One post on the screen. Swift: `struct GridPostRow: Identifiable`. */
export interface GridPostState {
  id: string;
  photoUrl: string;
  credit: string;
  author: string;
  /** Under the handle in the post header: where it was taken, else the profile's name. */
  subtitle: string;
  /** "Nov 24, 2026", "Oct 2024", or null when unknown. */
  dateLine: string | null;
  /** Why the photo is covered, while it is. Null once shown, and for most photos. */
  coverMessage: string | null;
}

/**
 * A photo opened from a plant's, animal's or the sunset's grid, shown as a post, followed by the rest of the
 * grid after it so the viewer can keep scrolling, as on Instagram. Swift: `@Observable final class PhotoPostViewModel`.
 */
export function usePhotoPostViewModel(profile: PostProfile, photoId: string) {
  const { state, dispatch } = useAppStore();

  let handle = '';
  let name = '';
  let avatar: GlyphArt | null = null;
  let posts: GridPost[] = [];
  switch (profile.kind) {
    case 'plant': {
      const species = state.species.find((s) => s.id === profile.speciesId);
      if (species) {
        handle = handleFor(species.commonName);
        name = species.commonName;
        avatar = plantArt(species.glyph, PLANT_AVATAR_ART_WIDTH);
      }
      posts = plantGridPosts(profile.speciesId, state.capturedPhotos);
      break;
    }
    case 'animal': {
      const animal = state.animals.find((a) => a.id === profile.animalId);
      if (animal) {
        handle = handleFor(animal.commonName);
        name = animal.commonName;
        avatar = animal.glyph ? stitchArt(stitchAnimal[animal.glyph], ANIMAL_AVATAR_ART_WIDTH) : null;
      }
      posts = animalGridPosts(profile.animalId);
      break;
    }
    case 'sunset':
      handle = SUNSET_HANDLE;
      name = 'Sunset';
      avatar = stitchArt(stitchSunset, ANIMAL_AVATAR_ART_WIDTH);
      posts = sunsetGridPosts(state.ownSunsetPhotos);
      break;
  }

  // The tapped post first, then the grid after it.
  const start = Math.max(0, posts.findIndex((p) => p.id === photoId));
  const rows: GridPostState[] = posts.slice(start).map((p) => ({
    id: p.id,
    photoUrl: p.photoUrl,
    credit: p.credit,
    author: p.author,
    subtitle: p.place ?? name,
    dateLine: p.takenOn ? formatTakenOn(p.takenOn) : null,
    coverMessage: activeCoverMessage(p.contentNotice, state.revealedPostIds.includes(p.id), state.settings.coverGraphicPhotos),
  }));

  return {
    state: { title: 'Posts', handle, avatar, posts: rows },
    actions: {
      back: () => dispatch({ type: 'pop' }),
      revealPhoto: (postId: string) => dispatch({ type: 'revealPostPhoto', postId }),
    },
  };
}
