// Shared by build-animal-stitches.mjs and build-plant-stitches.mjs.
// Turns an ASCII cell pattern into the codex's cross-stitch SVG: a "+" per cell, one <path> per thread colour.
//
// '.' is empty cloth (short rows are padded with it); any other character is a thread from the palette.

const CELL = 2;

const f = (n) => +n.toFixed(2);

/** One "+" stitch filling cell (c, r), with the grid starting at (originX, 0). */
function stitch(c, r, originX) {
  const x = originX + c * CELL;
  const y = r * CELL;
  return (
    `M${f(x)} ${f(y + 0.64)}H${f(x + 2)}V${f(y + 1.35)}H${f(x)}V${f(y + 0.64)}Z` +
    `M${f(x + 0.64)} ${f(y)}H${f(x + 1.35)}V${f(y + 2)}H${f(x + 0.64)}V${f(y)}Z`
  );
}

/**
 * @param {object} options
 * @param {string} options.id      `<g id>`, e.g. "Stitch animal / raccoon"
 * @param {number} options.cols    cells across
 * @param {number} options.rows    cells down
 * @param {number} options.width   SVG width / viewBox width
 * @param {number} options.height  SVG height / viewBox height
 * @param {number} [options.originX] where column 0 starts (plants sit one unit in from the edge)
 * @param {Record<string, string>} options.palette thread character → #RRGGBB
 * @param {string[]} options.pattern exactly `rows` strings, each at most `cols` long
 */
export function stitchSvg({ id, cols, rows, width, height, originX = 0, palette, pattern }) {
  if (pattern.length !== rows) throw new Error(`${id}: expected ${rows} rows, got ${pattern.length}`);
  const paths = new Map(Object.keys(palette).map((k) => [k, '']));
  pattern.forEach((row, r) => {
    if (row.length > cols) throw new Error(`${id} row ${r}: ${row.length} cols, max ${cols}`);
    [...row.padEnd(cols, '.')].forEach((ch, c) => {
      if (ch === '.') return;
      if (!paths.has(ch)) throw new Error(`${id} row ${r}: no thread for "${ch}"`);
      paths.set(ch, paths.get(ch) + stitch(c, r, originX));
    });
  });
  const unused = [...paths].filter(([, d]) => !d).map(([k]) => k);
  if (unused.length) throw new Error(`${id}: palette threads never used: ${unused.join(', ')}`);
  const body = [...paths].map(([k, d]) => `<path d="${d}" fill="${palette[k]}"/>`).join('\n');
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg">\n<g id="${id}">\n${body}\n</g>\n</svg>\n`;
}
