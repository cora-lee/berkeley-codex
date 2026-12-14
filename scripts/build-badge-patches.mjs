// Builds the embroidered-patch badge shapes as monochrome template SVGs in public/assets.
// Run: node scripts/build-badge-patches.mjs
//
// Each shape is three layers drawn on top of each other and tinted from tokens at runtime
// (Swift: three `Image(...).renderingMode(.template)` in a `ZStack`):
//   badge-<shape>-rim.svg     the patch's coloured twill edge
//   badge-<shape>-field.svg   the cream centre the stitch art sits on
//   badge-<shape>-stitch.svg  a running stitch around the edge, sewn in thread colour
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets');
const SIZE = 100;
const C = SIZE / 2;

/** How far in from the edge each layer sits, as a scale about the centre. */
const STITCH_SCALE = 0.85;
const FIELD_SCALE = 0.74;
/** Running stitch: dash, gap and thread width in final (unscaled) units. */
const STITCH_DASH = 4.2;
const STITCH_GAP = 2.8;
const STITCH_WIDTH = 2.4;

const round = (n) => Math.round(n * 100) / 100;

function polygon(points) {
  return `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join(' L')} Z`;
}

/** Round patch. */
const roundShape = `M${C} 2 A48 48 0 1 1 ${C} 98 A48 48 0 1 1 ${C} 2 Z`;

/** Pointy-top hexagon, a honeycomb cell. */
const hexagon = polygon(
  Array.from({ length: 6 }, (_, i) => {
    const a = ((-90 + i * 60) * Math.PI) / 180;
    return [C + 49 * Math.cos(a), C + 49 * Math.sin(a)];
  }),
);

/** Scalloped edge, like a rain cloud or a flower: bumps on a circle. */
function scallop(bumps = 14, radius = 41, bump = 9.5) {
  const parts = [];
  for (let i = 0; i < bumps; i += 1) {
    const a0 = (2 * Math.PI * i) / bumps - Math.PI / 2;
    const a1 = (2 * Math.PI * (i + 1)) / bumps - Math.PI / 2;
    const p0 = [C + radius * Math.cos(a0), C + radius * Math.sin(a0)];
    const p1 = [C + radius * Math.cos(a1), C + radius * Math.sin(a1)];
    if (i === 0) parts.push(`M${round(p0[0])} ${round(p0[1])}`);
    parts.push(`A${bump} ${bump} 0 0 1 ${round(p1[0])} ${round(p1[1])}`);
  }
  return `${parts.join(' ')} Z`;
}

/** Heraldic shield, flat top with rounded shoulders. */
const shield = 'M12 6 L88 6 Q94 6 94 12 L94 48 C94 74 76 90 50 98 C24 90 6 74 6 48 L6 12 Q6 6 12 6 Z';

/** Arched window, rounded at the top. */
const arch = 'M12 98 Q8 98 8 94 L8 48 A42 42 0 0 1 92 48 L92 94 Q92 98 88 98 Z';

const shapes = { round: roundShape, hexagon, scallop: scallop(), shield, arch };

function svg(body) {
  return `<svg width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}" fill="none" xmlns="http://www.w3.org/2000/svg">\n${body}\n</svg>\n`;
}

function scaled(path, scale, attrs) {
  return `<path transform="translate(${C} ${C}) scale(${scale}) translate(${-C} ${-C})" d="${path}" ${attrs}/>`;
}

for (const [name, path] of Object.entries(shapes)) {
  writeFileSync(join(OUT, `badge-${name}-rim.svg`), svg(`<path d="${path}" fill="black"/>`));
  writeFileSync(join(OUT, `badge-${name}-field.svg`), svg(scaled(path, FIELD_SCALE, 'fill="black"')));
  // The transform scales the stroke too, so widths are divided back out.
  const s = STITCH_SCALE;
  writeFileSync(
    join(OUT, `badge-${name}-stitch.svg`),
    svg(
      scaled(
        path,
        s,
        `stroke="black" stroke-width="${round(STITCH_WIDTH / s)}" stroke-dasharray="${round(STITCH_DASH / s)} ${round(STITCH_GAP / s)}" stroke-linecap="round" stroke-linejoin="round"`,
      ),
    ),
  );
}
console.log(`Wrote ${Object.keys(shapes).length * 3} badge layers to ${OUT}`);
