// Hand-drawn rounded rectangles (Figma "drawn / box": "Draw it, don't construct it. Nothing ruler-straight.").
// Pure geometry, no DOM: this is the body of the Swift `DrawnRoundedRectangle: Shape`'s `path(in:)`.

/** How far the line strays from the true edge, in points. */
const WOBBLE = 0.85;
/** Distance between points along the edge, in points. */
const STEP = 3;
/** Rough length of one long and one short wave along the edge, in points. */
const LONG_WAVE = 46;
const SHORT_WAVE = 17;

interface Point {
  x: number;
  y: number;
  /** Outward normal. */
  nx: number;
  ny: number;
}

/** Points around a rounded rectangle, clockwise from the top-left corner's end, each with its outward normal. */
function outline(x: number, y: number, w: number, h: number, r: number): Point[] {
  const points: Point[] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number) => {
    const length = Math.hypot(x1 - x0, y1 - y0);
    const count = Math.max(1, Math.round(length / STEP));
    for (let i = 0; i < count; i++) {
      const t = i / count;
      points.push({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, nx, ny });
    }
  };
  const arc = (cx: number, cy: number, from: number) => {
    const count = Math.max(2, Math.round((Math.PI * r) / 2 / STEP));
    for (let i = 0; i < count; i++) {
      const a = from + (Math.PI / 2) * (i / count);
      const nx = Math.cos(a);
      const ny = Math.sin(a);
      points.push({ x: cx + r * nx, y: cy + r * ny, nx, ny });
    }
  };
  edge(x + r, y, x + w - r, y, 0, -1);
  arc(x + w - r, y + r, -Math.PI / 2);
  edge(x + w, y + r, x + w, y + h - r, 1, 0);
  arc(x + w - r, y + h - r, 0);
  edge(x + w - r, y + h, x + r, y + h, 0, 1);
  arc(x + r, y + h - r, Math.PI / 2);
  edge(x, y + h - r, x, y + r, -1, 0);
  arc(x + r, y + r, Math.PI);
  return points;
}

/**
 * SVG path data for a hand-drawn rounded rectangle filling `width` × `height`, pulled in by `inset` (half the line
 * width, so a stroke sits inside the frame like `.strokeBorder`). The wobble is periodic around the outline, so the
 * line closes without a seam, and seeded by the size, so a view keeps the same line from render to render.
 */
export function drawnRoundedRectPath(width: number, height: number, cornerRadius: number, inset: number): string {
  const w = width - inset * 2;
  const h = height - inset * 2;
  if (w <= 0 || h <= 0) return '';
  const r = Math.max(0, Math.min(cornerRadius - inset, w / 2, h / 2));
  const points = outline(inset, inset, w, h, r);
  const perimeter = points.length * STEP;
  // Whole numbers of waves around the outline, so the end meets the start.
  const longWaves = Math.max(1, Math.round(perimeter / LONG_WAVE));
  const shortWaves = Math.max(2, Math.round(perimeter / SHORT_WAVE));
  const phase1 = (width * 12.9898 + height * 78.233) % (Math.PI * 2);
  const phase2 = (width * 39.3467 + height * 11.135) % (Math.PI * 2);
  // Small shapes (pins, dots, avatars) wobble less, or they read as blobs.
  const amplitude = WOBBLE * Math.min(1, Math.max(0.25, Math.min(w, h) / 80));
  return (
    points
      .map((p, i) => {
        const t = (i / points.length) * Math.PI * 2;
        const offset = amplitude * (0.7 * Math.sin(longWaves * t + phase1) + 0.3 * Math.sin(shortWaves * t + phase2));
        const x = p.x + p.nx * offset;
        const y = p.y + p.ny * offset;
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join('') + 'Z'
  );
}
