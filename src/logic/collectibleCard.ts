import type { CardKind, CollectibleCard } from '../models/CollectibleCard';
import type { CodexEntry } from '../models/CodexEntry';
import type { PhotoSource } from '../models/Photo';
import type { Species } from '../models/Species';
import type { InvasiveRating } from '../models/PlantGuide';
import { formatCodexTag } from './codex';
import type { Animal, AnimalEntry } from '../models/Animal';
import { plantArt, stitchAnimal } from '../ui/glyphs';

export function cardKind(species: Species, invasive: InvasiveRating | null): CardKind {
  if (invasive) return 'invasive';
  return species.nativeStatus === 'introduced' ? 'introduced' : 'native';
}

export function cardKindLabel(species: Species, invasive: InvasiveRating | null): string {
  if (invasive) return `INVASIVE · ${invasive.toUpperCase()}`;
  switch (species.nativeStatus) {
    case 'endemic':
      return 'CA ENDEMIC';
    case 'native':
      return 'CA NATIVE';
    case 'introduced':
      return 'INTRODUCED';
  }
}

export function makeCollectibleCard(
  species: Species,
  entry: CodexEntry,
  photo: PhotoSource | null,
  invasive: InvasiveRating | null,
): CollectibleCard {
  const found = [entry.foundAt, entry.foundOn === 'now' ? 'Today' : entry.foundOn].filter(Boolean).join(' · ');
  return {
    id: species.id,
    name: species.commonName,
    scientificName: species.scientificName,
    numberTag: formatCodexTag(species.number),
    kind: cardKind(species, invasive),
    kindLabel: cardKindLabel(species, invasive),
    isRare: species.isRare,
    photo,
    photoContentMode: 'fill',
    art: plantArt(species.glyph, 60).name,
    artWidth: 60,
    fieldNote: species.fieldNote,
    foundLine: found,
  };
}

function foundLine(foundAt: string | undefined, foundOn: string | undefined): string {
  return [foundAt, foundOn === 'now' ? 'Today' : foundOn].filter(Boolean).join(' · ');
}

/** Animal card: the photo in the window, the stitch art as its emblem. */
export function makeAnimalCard(animal: Animal, entry: AnimalEntry, photo: PhotoSource | null): CollectibleCard | null {
  if (!animal.glyph) return null;
  const kind: CardKind = animal.nativeStatus === 'introduced' ? 'introduced' : 'native';
  return {
    id: animal.id,
    name: animal.commonName,
    scientificName: animal.scientificName,
    numberTag: formatAnimalTag(animal.number),
    kind,
    kindLabel: kind === 'introduced' ? 'INTRODUCED' : 'CA NATIVE',
    isRare: animal.isRare,
    // Animals sit anywhere in the frame (on a branch, at the edge), so show the whole photo.
    photo,
    photoContentMode: 'fit',
    art: stitchAnimal[animal.glyph],
    artWidth: 150,
    fieldNote: animal.fieldNote,
    foundLine: foundLine(entry.foundAt, entry.foundOn),
  };
}

export function formatAnimalTag(number: number): string {
  return formatCodexTag(number);
}
