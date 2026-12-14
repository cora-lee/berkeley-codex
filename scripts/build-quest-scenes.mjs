// Builds the pixel sprites for the little animated scene at the top of a quest page, as monochrome template SVGs in
// public/assets. Run: node scripts/build-quest-scenes.mjs
//
// Every sprite is one colour, tinted from tokens at runtime so it follows light and dark mode
// (Swift: `Image("scene-…").renderingMode(.template).foregroundStyle(…)`, with `.interpolation(.none)`).
// One art pixel is drawn as one SVG unit; the asset catalog sizes it at PIXEL points per art pixel.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets');
/** Points per art pixel. Keep in step with `metrics.scenePixel` in src/ui/tokens.ts. */
const PIXEL = 3;
/** Wide strips are drawn the width of the scene on an iPhone: 393 − 2 × 24 margin = 345 pt. */
const STRIP_COLS = 115;

/** Rows of '#' (filled) and '.' (empty) → one path of merged horizontal runs. */
function pixelSvg(id, rows) {
  const cols = Math.max(...rows.map((r) => r.length));
  let d = '';
  rows.forEach((row, y) => {
    const cells = row.padEnd(cols, '.');
    let x = 0;
    while (x < cols) {
      if (cells[x] !== '#') {
        x += 1;
        continue;
      }
      let end = x;
      while (end < cols && cells[end] === '#') end += 1;
      d += `M${x} ${y}H${end}V${y + 1}H${x}Z`;
      x = end;
    }
  });
  if (!d) throw new Error(`${id}: empty sprite`);
  const svg = `<svg width="${cols}" height="${rows.length}" viewBox="0 0 ${cols} ${rows.length}" fill="none" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">\n<path id="${id}" d="${d}" fill="#000"/>\n</svg>\n`;
  return { svg, cols, rows: rows.length };
}

/** A sprite from a predicate over its cells. */
function fromFn(cols, rows, inside) {
  return Array.from({ length: rows }, (_, y) => Array.from({ length: cols }, (_, x) => (inside(x, y) ? '#' : '.')).join(''));
}

const inCircle = (x, y, cx, cy, r) => (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r;

/** Deterministic value noise so the hills come out the same every build. */
function noise(seed) {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const knots = Array.from({ length: 12 }, rand);
  return (t) => {
    const p = t * (knots.length - 1);
    const i = Math.floor(p);
    const f = p - i;
    const a = knots[i];
    const b = knots[Math.min(i + 1, knots.length - 1)];
    return a + (b - a) * (f * f * (3 - 2 * f));
  };
}

/** A strip whose top edge is a stepped skyline: heights move in `step`-wide plateaus, like hand-placed pixels. */
function skyline(rows, low, high, seed, step = 3, waves = 1) {
  const n = noise(seed);
  const heights = [];
  for (let x = 0; x < STRIP_COLS; x += 1) {
    const plateau = Math.floor(x / step) * step;
    const t = (plateau / STRIP_COLS) * waves;
    heights.push(Math.round(low + (high - low) * n(t % 1)));
  }
  return fromFn(STRIP_COLS, rows, (x, y) => y >= rows - heights[x]);
}

/** 4×4 Bayer ordered dither: sparse at the top, solid at the bottom, a pixel-art sky gradient. */
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
function dither(rows) {
  return fromFn(STRIP_COLS, rows, (x, y) => BAYER[y % 4][x % 4] / 16 < (y + 1) / rows);
}

const sprites = {
  'scene-sun': fromFn(11, 11, (x, y) => {
    const disk = inCircle(x, y, 5.5, 5.5, 3.6);
    const ray = (x === 5 && (y === 0 || y === 10)) || (y === 5 && (x === 0 || x === 10)) || ((x === 1 || x === 9) && (y === 1 || y === 9));
    return disk || ray;
  }),
  'scene-moon': fromFn(9, 9, (x, y) => inCircle(x, y, 4.5, 4.5, 4.4) && !inCircle(x, y, 6.6, 3.4, 3.8)),
  'scene-star': ['..#..', '..#..', '#####', '..#..', '..#..'],
  'scene-sparkle': ['.#.', '###', '.#.'],
  'scene-cloud': [
    '......####......',
    '....########....',
    '..###########...',
    '.##############.',
    '################',
    '################',
  ],
  'scene-drop': ['#', '#', '#'],
  'scene-splash': ['#...#', '.#.#.'],
  'scene-leaf': ['....##', '..####', '.####.', '.###..', '####..', '#.....'],
  'scene-ripple': ['..###..', '##...##'],
  'scene-flower': ['..#..', '.###.', '##.##', '.###.', '..#..'],
  'scene-stem': ['.#.', '.##', '.#.', '##.', '.#.'],
  'scene-reeds': [
    '.#.....#.',
    '.#..#..#.',
    '###.#.###',
    '###.#.###',
    '###.#.###',
    '.#.###.#.',
    '.#.###.#.',
    '.#.###.#.',
    '.#..#..#.',
    '.##.#..#.',
    '..#.#.##.',
    '..#.#.#..',
    '..#.#.#..',
    '..#.#.#..',
  ],
  'scene-tree': fromFn(21, 20, (x, y) => {
    const canopy =
      inCircle(x, y, 10.5, 6, 5.5) || inCircle(x, y, 5.5, 9, 4.6) || inCircle(x, y, 15.5, 9, 4.6) || inCircle(x, y, 10.5, 10.5, 4.5);
    const trunk = x >= 9 && x <= 11 && y >= 12;
    const branch = y === 13 && (x === 8 || x === 12);
    return canopy || trunk || branch;
  }),
  'scene-hills-far': skyline(22, 9, 21, 97, 3, 1),
  'scene-hills-near': skyline(12, 5, 11, 4211, 2, 1.6),
  'scene-water': fromFn(STRIP_COLS, 10, (x, y) => y >= 2 || (y === 1 && x % 9 > 1) || (y === 0 && x % 9 > 3 && x % 9 < 7)),
  'scene-haze': dither(28),
};

const catalog = [];
for (const [name, rows] of Object.entries(sprites)) {
  const { svg, cols, rows: height } = pixelSvg(name, rows);
  writeFileSync(join(OUT, `${name}.svg`), svg);
  catalog.push(`${name}.svg  ${cols}×${height} px → ${cols * PIXEL}×${height * PIXEL} pt`);
}
console.log(catalog.join('\n'));
