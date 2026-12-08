// Builds public/assets/stitch-animal-*.svg from the ASCII patterns below.
// Same stitch as the plant art: a "+" on a 2-unit cell grid, one <path> per thread colour.
// Every animal shares one canvas (COLS x ROWS cells), standing on the bottom row.
//
//   node scripts/build-animal-stitches.mjs
//
// '.' is empty cloth (short rows are padded with it); any other character is a thread from that animal's palette.

import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const COLS = 22;
const ROWS = 18;
const CELL = 2;

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets');

/** One "+" stitch filling cell (c, r), drawn exactly like the plant art. */
function stitch(c, r) {
  const x = c * CELL;
  const y = r * CELL;
  const f = (n) => +n.toFixed(2);
  return (
    `M${f(x)} ${f(y + 0.64)}H${f(x + 2)}V${f(y + 1.35)}H${f(x)}V${f(y + 0.64)}Z` +
    `M${f(x + 0.64)} ${f(y)}H${f(x + 1.35)}V${f(y + 2)}H${f(x + 0.64)}V${f(y)}Z`
  );
}

function build({ name, palette, rows }) {
  if (rows.length !== ROWS) throw new Error(`${name}: expected ${ROWS} rows, got ${rows.length}`);
  const paths = new Map(Object.keys(palette).map((k) => [k, '']));
  rows.forEach((row, r) => {
    if (row.length > COLS) throw new Error(`${name} row ${r}: ${row.length} cols, max ${COLS}`);
    [...row.padEnd(COLS, '.')].forEach((ch, c) => {
      if (ch === '.') return;
      if (!paths.has(ch)) throw new Error(`${name} row ${r}: no thread for "${ch}"`);
      paths.set(ch, paths.get(ch) + stitch(c, r));
    });
  });
  const w = COLS * CELL;
  const h = ROWS * CELL;
  const body = [...paths]
    .filter(([, d]) => d)
    .map(([k, d]) => `<path d="${d}" fill="${palette[k]}"/>`)
    .join('\n');
  const svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" xmlns="http://www.w3.org/2000/svg">\n<g id="Stitch animal / ${name}">\n${body}\n</g>\n</svg>\n`;
  writeFileSync(join(out, `stitch-animal-${name}.svg`), svg);
}

const animals = [
  {
    name: 'raccoon',
    palette: { o: '#4A4744', g: '#8C8781', l: '#D8D2C6', k: '#2A2624', w: '#F7F4EE' },
    rows: [
      '',
      '',
      '',
      '',
      '',
      '.o...o',
      'olo.olo..oooooo',
      'ogggggooogggggggo',
      'owwgwwoggggggggggooooo',
      'kwkkkwkgggggggggggkgkk',
      'okkwkkogggggggggggkgkk',
      '.llkll.ggggggggggooooo',
      '..olo..oggggggggo',
      '.......oggooooggo',
      '........og....og',
      '........og....og',
      '........og....og',
      '........kk....kk',
    ],
  },
  {
    name: 'squirrel',
    palette: { o: '#8A4E25', b: '#C47A3E', y: '#E7A961', t: '#D9915A', k: '#2A2624', a: '#9A7444', c: '#5A3E28' },
    rows: [
      '.............oooo',
      '...........ootttto',
      '..........otttbbtto',
      '..........otbbbbbto',
      '...o.o....otbboobbto',
      '..oboboo...oo..obbto',
      '..obbbbbo......obbto',
      '.obkbbbbo.....obbto',
      'okbbbbbbo....obbbto',
      '.oooybbbbo..obbbto',
      '...oyycbbbooobbbto',
      '...oyaacbbbbbbbto',
      '...oyyaabbbbbbbo',
      '....oyybbbbbbbbo',
      '....oyybbbbbbbo',
      '....oyybbbbbbo',
      '...ooyyobbbbo',
      '..ooo.ooooooo',
    ],
  },
  {
    name: 'crow',
    palette: { o: '#1E1E22', b: '#34353D', s: '#545A6B', e: '#C9CDD6', k: '#3A3A40', l: '#4A4744' },
    rows: [
      '',
      '',
      '',
      '....ooo',
      '...obbbo',
      '..obebbbo',
      'kkobbbbbo',
      '.kkobbbbbo',
      '....obbbbboooo',
      '....obbsssbbbbooo',
      '....obbbsssssbbbboo',
      '.....obbbbsssssbbbbooo',
      '......obbbbbsssssbbbbo',
      '.......obbbbbbbbbooo',
      '........ooobbbooo',
      '..........l..l',
      '..........l..l',
      '.........ll.ll',
    ],
  },
  {
    name: 'turkey',
    palette: { o: '#4A3226', b: '#6B4A3A', f: '#A6774D', t: '#D2A56A', h: '#8DA3C9', r: '#C8323A', y: '#D9A633', k: '#2A2624', l: '#C98468' },
    rows: [
      '',
      '..........tttttt',
      '........ttffffffttt',
      '.......tffbbbbbbfftt',
      '..hh..tfbbffffffbbfft',
      '.hkhh.tfbfbbbbbbfbbft',
      'yhhhh.tfbfbooooofbbft',
      '..rhh.tfbfoobbbbofbft',
      '..rho.tfbooffbbbbofft',
      '...hoootoobbffbbbbbo',
      '....obbbbbbbbffbbbbo',
      '.....obbffbbbbbbbbo',
      '......obbbffbbbbbo',
      '.......oobbbbbboo',
      '.........oooooo',
      '.........l...l',
      '.........l...l',
      '........ll..ll',
    ],
  },
  {
    name: 'deer',
    palette: { o: '#6E5238', b: '#B98E63', l: '#E8D8BC', k: '#2A2624', a: '#CDB98F', h: '#3E3B3A' },
    rows: [
      '....a..a',
      '....aa.a..a',
      '.....aaaaa',
      '......aa.oo',
      '....oobboblo',
      '..oobkbbbboo',
      '.obbbbbbbo',
      'kbbbbbblo',
      '.ooollbbo',
      '....olbbbooooooooooo',
      '....olbbbbbbbbbbbbbbkk',
      '....olbbbbbbbbbbbbbblk',
      '.....olbbbbbbbbbbbbbo',
      '.....oollllllllllbbbo',
      '......ob.ob....ob.ob',
      '......ob.ob....ob.ob',
      '......ob.ob....ob.ob',
      '......hh.hh....hh.hh',
    ],
  },
  {
    name: 'hummingbird',
    palette: { o: '#2F5A3A', g: '#4E8A55', m: '#8DB57C', r: '#C8336A', p: '#E05A93', w: '#D8D4CC', k: '#2A2624', v: '#A9B8B0', e: '#F7F4EE' },
    rows: [
      '',
      '..............vv',
      '.............vvvv',
      '............vvevv',
      '...........vvevv',
      '.....ooo..vvevv',
      '....orrrovvvvv',
      '...orkrrgoovv',
      'kkkorrrrgggmmoo',
      '...oprrpgggmmmmoo',
      '...orprwwgggmmmmmoo',
      '....oorwwwwggggmmmmo',
      '......oowwwwggoooggmoo',
      '........ooooo.....oggo',
      '...................ogo',
      '....................o',
      '',
      '',
    ],
  },
  {
    name: 'owl',
    palette: { o: '#5A4030', b: '#8C6A48', l: '#D9C4A0', d: '#6B4A3A', y: '#E0A93A', k: '#2A2624', t: '#7A5A3E', m: '#7FA86A' },
    rows: [
      '',
      '.....o.........o',
      '.....oo.......oo',
      '.....obo.....obo',
      '.....obbooooobbo',
      '.....obyyybyyybo',
      '.....obykybykybo',
      '.....obyyykyyybo',
      '.....oblllklllbo',
      '.....obldllldlbo',
      '.....obllldlllbo',
      '.....obldllldlbo',
      '.....obllldlllbo',
      '......obldldlbo',
      '.......obbbbbo',
      'm.......kk.kk.......m',
      'tttttttttttttttttttttt',
      '.m.m..............m.m',
    ],
  },
  {
    name: 'skunk',
    palette: { o: '#151413', k: '#3A3633', w: '#D9D3C7', g: '#A8A196', e: '#F7F4EE' },
    rows: [
      '',
      '..............oooo',
      '............ookkkkoo',
      '...........okkwwwwkko',
      '...........okwwggwwko',
      '............okkwwgwko',
      '.............okkwwwko',
      '..............okwwkko',
      '.....oooooooooowwwko',
      '...ookwwwwwwwwwwwkko',
      '..okkkkggwwwwwkkkkko',
      '.okekkkkkkkkkkkkkkko',
      'okkwkkkkkkkkkkkkkkko',
      '.ooookkkkkkkkkkkkkko',
      '.....okkkkkkkkkkkoo',
      '.....ok.ok....ok.ok',
      '.....ok.ok....ok.ok',
      '.....oo.oo....oo.oo',
    ],
  },
  {
    name: 'bear',
    // Oski: Cal's mascot bear in a gold sweater, Berkeley-blue collar, hem and "C".
    palette: { o: '#3A2416', b: '#7A4E2D', m: '#E2C09A', k: '#1E1A17', y: '#F2B705', n: '#123B6D' },
    rows: [
      '.....oo........oo',
      '....obbo......obbo',
      '....obboooooooobbo',
      '...obbbbbbbbbbbbbbo',
      '...obbbkbbbbbbkbbbo',
      '...obbbbmmmmmmbbbbo',
      '...obbbbmmkkmmbbbbo',
      '....obbbmkkkkmbbbo',
      '.....oobbbbbbbboo',
      '...oonnnnnnnnnnnnoo',
      '..oyyyyyyyyyyyyyyyyo',
      '.oyyyyyyynnnyyyyyyyyo',
      '.oyyyyyyynyyyyyyyyyyo',
      '.oyyyyyyynnnyyyyyyyyo',
      '.obyyyyyyyyyyyyyyyybo',
      '..oonnnnnnnnnnnnnnoo',
      '.....obbbo..obbbo',
      '....oooooo..oooooo',
    ],
  },
];

animals.forEach(build);
console.log(`Wrote ${animals.length} animal(s) to ${out}`);
