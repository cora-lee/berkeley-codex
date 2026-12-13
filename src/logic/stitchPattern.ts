import type { StitchPattern, StitchThread } from '../models/CodexIllustration';

/**
 * Reads a stitch SVG back into its cell grid.
 *
 * Every stitch is a "+" on a 2-unit cell: a horizontal bar `M x y+0.64 H x+2 …` then a vertical bar.
 * Plant art sits one unit in from the left edge (cells start at x = 1); animal art starts at 0.
 */
const CELL = 2;
const BAR_INSET = 0.64;

/** Characters used for thread keys, in order. "." is reserved for bare cloth. */
const THREAD_KEYS = 'abcdefghijklmnopqrstuvwxyz';

interface Bar {
  x: number;
  y: number;
}

function viewBoxSize(svg: string): { width: number; height: number } {
  const match = svg.match(/viewBox="\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)\s*"/);
  if (!match) throw new Error('Stitch SVG has no viewBox');
  return { width: Number(match[1]), height: Number(match[2]) };
}

/** The horizontal bar of each stitch in one path's `d`. */
function horizontalBars(d: string): Bar[] {
  const bars: Bar[] = [];
  for (const match of d.matchAll(/M([\d.]+) ([\d.]+)H([\d.]+)/g)) {
    const x = Number(match[1]);
    const y = Number(match[2]);
    const end = Number(match[3]);
    if (Math.abs(end - x - CELL) < 0.01) bars.push({ x, y: y - BAR_INSET });
  }
  return bars;
}

/** Offset of `n` within its cell, rounded so float residue (3.9999…) wraps to 0 rather than 2. */
const cellOffset = (n: number) => (Math.round((((n % CELL) + CELL) % CELL) * 100) / 100) % CELL;

export function parseStitchSvg(svg: string): StitchPattern {
  const { width, height } = viewBoxSize(svg);
  const byColor = new Map<string, Bar[]>();
  for (const match of svg.matchAll(/<path\b[^>]*?\sd="([^"]+)"[^>]*?\sfill="(#[0-9A-Fa-f]{6})"/g)) {
    const hex = match[2]!.toUpperCase();
    byColor.set(hex, [...(byColor.get(hex) ?? []), ...horizontalBars(match[1]!)]);
  }
  const all = [...byColor.values()].flat();
  if (all.length === 0) throw new Error('Stitch SVG has no stitches');

  // Grid origin: the offset every stitch shares (1 for plants, 0 for animals).
  const originX = cellOffset(all[0]!.x);
  const originY = cellOffset(all[0]!.y);
  const cellOf = (bar: Bar) => ({ c: Math.round((bar.x - originX) / CELL), r: Math.round((bar.y - originY) / CELL) });

  const cells = all.map(cellOf);
  const cols = Math.max(Math.floor((width - originX) / CELL + 0.5), ...cells.map((cell) => cell.c + 1));
  const rowCount = Math.max(Math.floor((height - originY) / CELL), ...cells.map((cell) => cell.r + 1));

  const grid: string[][] = Array.from({ length: rowCount }, () => Array.from({ length: cols }, () => '.'));
  const threads: StitchThread[] = [];
  [...byColor].forEach(([hex, bars], index) => {
    const key = THREAD_KEYS[index];
    if (!key) throw new Error('Too many threads in one stitch SVG');
    threads.push({ key, hex });
    for (const bar of bars) {
      const { c, r } = cellOf(bar);
      grid[r]![c] = key;
    }
  });
  return { cols, rows: grid.map((row) => row.join('')), threads };
}

/** Number of stitched cells in a pattern. */
export function stitchCount(pattern: StitchPattern): number {
  return pattern.rows.reduce((sum, row) => sum + row.replace(/\./g, '').length, 0);
}
