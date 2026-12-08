import type { AnimalSighting } from '../models/Animal';

const MINUTES_PER_UNIT: Record<string, number> = { m: 1, h: 60, d: 60 * 24, w: 60 * 24 * 7 };

/** "5m", "2h", "1d", "1w" → minutes ago. Unknown formats sort last. Swift: sightings carry a real `Date`; this goes away. */
export function minutesAgo(spottedAgo: string): number {
  const match = /^(\d+)([mhdw])$/.exec(spottedAgo);
  if (!match) return Number.POSITIVE_INFINITY;
  return Number(match[1]) * (MINUTES_PER_UNIT[match[2] ?? 'm'] ?? 1);
}

/** "5m" → "5m ago". Swift: `Text(date, format: .relative(presentation: .named))`. */
export function formatSeenAgo(spottedAgo: string): string {
  return `${spottedAgo} ago`;
}

export function newestFirst<T extends { spottedAgo: string }>(sightings: T[]): T[] {
  return [...sightings].sort((a, b) => minutesAgo(a.spottedAgo) - minutesAgo(b.spottedAgo));
}

/** Animals move, so the campus map shows only where each one was seen last. */
export function latestPerAnimal(sightings: AnimalSighting[]): AnimalSighting[] {
  const latest = new Map<string, AnimalSighting>();
  for (const sighting of newestFirst(sightings)) {
    if (!latest.has(sighting.animalId)) latest.set(sighting.animalId, sighting);
  }
  return [...latest.values()];
}
