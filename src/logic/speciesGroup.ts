import type { NativeStatus, SpeciesGroup } from '../models/Species';

/** "Fungus", "Lichen"… Swift: `extension SpeciesGroup { var label: String }`. */
export function speciesGroupLabel(group: SpeciesGroup): string {
  switch (group) {
    case 'plant':
      return 'Plant';
    case 'fern':
      return 'Fern';
    case 'moss':
      return 'Moss';
    case 'lichen':
      return 'Lichen';
    case 'fungus':
      return 'Fungus';
    case 'slimeMold':
      return 'Slime mold';
  }
}

/** Only true plants get a "Group" row; for them it would only say "Plant". */
export function showsGroup(group: SpeciesGroup): boolean {
  return group !== 'plant';
}

/** The label for `Species.blooms`: flowers bloom, mushrooms fruit, ferns shed spores, mosses and lichens just have a season. */
export function seasonRowLabel(group: SpeciesGroup): string {
  switch (group) {
    case 'plant':
      return 'Blooms';
    case 'fern':
      return 'Spores';
    case 'fungus':
    case 'slimeMold':
      return 'Fruits';
    case 'moss':
    case 'lichen':
      return 'Look for it';
  }
}

/** Cal-IPC lists vascular plants only, so mushrooms, mosses and lichens have no invasive rating to show. */
export function hasInvasiveListing(group: SpeciesGroup): boolean {
  return group === 'plant' || group === 'fern';
}

/** Body of the native / introduced status card on a profile. */
export function nativeStatusBody(group: SpeciesGroup, status: NativeStatus): string {
  const isPlant = group === 'plant' || group === 'fern';
  switch (status) {
    case 'endemic':
      return isPlant
        ? 'Grows wild only in California. Great to plant and protect.'
        : 'Grows wild only in California. Leave it where it grows.';
    case 'native':
      return isPlant
        ? 'Grows wild in California. Great to plant and protect.'
        : 'Grows wild in California. Leave it where it grows.';
    case 'introduced':
      return isPlant
        ? 'Planted here from elsewhere. Cal-IPC does not rate it invasive.'
        : 'Arrived from elsewhere, often on planted tree roots.';
  }
}
