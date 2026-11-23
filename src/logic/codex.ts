import type { CodexEntry, CodexProgress, CodexSort } from '../models/CodexEntry';
import type { NativeStatus, Species } from '../models/Species';

export function formatCodexNumber(number: number): string {
  return String(number).padStart(3, '0');
}

export function formatCodexTag(number: number): string {
  return `#${formatCodexNumber(number)}`;
}

export function formatNativeStatus(status: NativeStatus): string {
  switch (status) {
    case 'endemic':
      return 'Yes — CA endemic';
    case 'native':
      return 'Yes — CA native';
    case 'introduced':
      return 'No — introduced';
  }
}

export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

export function nextSort(sort: CodexSort): CodexSort {
  switch (sort) {
    case 'numberAscending':
      return 'numberDescending';
    case 'numberDescending':
      return 'name';
    case 'name':
      return 'numberAscending';
  }
}

export function sortLabel(sort: CodexSort): string {
  switch (sort) {
    case 'numberAscending':
      return 'SORT: NO. ↓';
    case 'numberDescending':
      return 'SORT: NO. ↑';
    case 'name':
      return 'SORT: A–Z';
  }
}

export interface CodexItem {
  entry: CodexEntry;
  species: Species;
}

export function sortCodex(items: CodexItem[], sort: CodexSort): CodexItem[] {
  const sorted = [...items];
  switch (sort) {
    case 'numberAscending':
      return sorted.sort((a, b) => a.species.number - b.species.number);
    case 'numberDescending':
      return sorted.sort((a, b) => b.species.number - a.species.number);
    case 'name':
      // Undiscovered entries have no visible name, so they sink to the end.
      return sorted.sort((a, b) => {
        if (a.entry.status !== b.entry.status) return a.entry.status === 'collected' ? -1 : 1;
        return a.species.commonName.localeCompare(b.species.commonName);
      });
  }
}

export function codexProgress(items: CodexItem[], totalCount: number, postCount: number): CodexProgress {
  const collected = items.filter((item) => item.entry.status === 'collected');
  return {
    collectedCount: collected.length,
    totalCount,
    postCount,
    rareCount: collected.filter((item) => item.species.isRare).length,
    fraction: totalCount === 0 ? 0 : collected.length / totalCount,
  };
}

/** Feed handles look like `@coast_live_oak`. */
export function speciesHandle(species: Species): string {
  return species.commonName.toLowerCase().replace(/[^a-z]+/g, '_');
}
