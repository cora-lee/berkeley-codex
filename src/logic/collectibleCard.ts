import type { CardKind, CollectibleCard } from '../models/CollectibleCard';
import type { CodexEntry } from '../models/CodexEntry';
import type { PhotoSource } from '../models/Photo';
import type { Species } from '../models/Species';
import type { InvasiveRating } from '../models/PlantGuide';
import { formatCodexTag } from './codex';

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
    glyph: species.glyph,
    fieldNote: species.fieldNote,
    foundLine: found,
  };
}
