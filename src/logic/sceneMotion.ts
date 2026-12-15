// Poses for the little animated pixel scene on a quest page, as pure functions of time.
// Swift: the body of a `TimelineView`: every sprite's pose is computed from `context.date`, nothing is stored.

/** A point in the scene as fractions of its width and height, from the top leading corner. */
export interface ScenePoint {
  x: number;
  y: number;
}

/** The part of the scene a crowd of sprites moves in, as fractions. */
export interface SceneBand {
  top: number;
  bottom: number;
  leading: number;
  trailing: number;
}

/** Where a sprite is this frame, and how it's drawn there. */
export interface SpritePose {
  x: number;
  y: number;
  opacity: number;
  /** Mirrored left to right. */
  flipped: boolean;
  /** Quarter turns clockwise, so a tumbling sprite stays on the pixel grid. */
  quarterTurns: number;
  /** Nudges in whole art pixels: up, and to the trailing side. */
  lift: number;
  shift: number;
  /** A stable 0…1 per sprite, for picking its tint or size from a short list. */
  variant: number;
}

/**
 * How a crowd of sprites moves.
 * - `fall`: rain, straight down with a slight slant.
 * - `flutter`: leaves, tumbling down in quarter turns and swaying.
 * - `drift`: clouds, crossing the sky at their own pace.
 * - `twinkle`: stars and puddle splashes, holding still and dimming now and then.
 * - `blink`: fireflies, wandering around a spot and glowing on and off.
 * - `flow`: ripples sliding along the creek.
 * - `nod`: flowers in a row, heads nodding a pixel either way.
 */
export type FieldMotion = 'fall' | 'flutter' | 'drift' | 'twinkle' | 'blink' | 'flow' | 'nod';

export interface FieldSpec {
  motion: FieldMotion;
  count: number;
  band: SceneBand;
  /** Seconds per cycle; each sprite runs a little faster or slower than this. */
  period: number;
  /** Seconds to wander around their spot (`blink` only). */
  wanderPeriod: number;
  /** Separates crowds that share a band, so they don't line up. */
  seed: number;
}

/**
 * How the quest's animal gets about.
 * - `paddle`: to and fro on the water, bobbing.
 * - `hop`: sits, then hops to the other side.
 * - `peck`: clings in place, pecking in bursts.
 * - `orbit`: flies a figure eight, wings buzzing.
 * - `perch`: sits still, looking one way and then the other.
 */
export type CritterMotion = 'paddle' | 'hop' | 'peck' | 'orbit' | 'perch';

const TAU = Math.PI * 2;

const fract = (n: number) => n - Math.floor(n);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A repeatable 0…1 for sprite `index`, so every frame agrees where a sprite lives. */
function random(seed: number, index: number, salt: number): number {
  return fract(Math.sin(seed * 12.9898 + index * 78.233 + salt * 37.719) * 43758.5453);
}

/** 0…1 through this sprite's cycle; each sprite runs at 80–130 % of `period` and starts somewhere different. */
function cycle(time: number, period: number, seed: number, index: number): number {
  const pace = period * (0.8 + 0.5 * random(seed, index, 2));
  return fract(random(seed, index, 1) + time / pace);
}

/** Bright most of a cycle (`t` 0…1), then a quick dim and back: in frames, not a fade. */
function twinkleOpacity(t: number): number {
  return t < 0.6 ? 1 : t < 0.72 ? 0.45 : t < 0.84 ? 0.15 : 0.45;
}

/** A sparkle that stays put and twinkles on its own beat; `offset` (0…1) staggers sparkles side by side. */
export function sparkleOpacity(period: number, offset: number, time: number): number {
  return twinkleOpacity(fract(time / period + offset));
}

const still = { opacity: 1, flipped: false, quarterTurns: 0, lift: 0, shift: 0 };

function fieldPose(spec: FieldSpec, index: number, time: number): SpritePose {
  const { band, period, seed } = spec;
  const r = (salt: number) => random(seed, index, salt);
  const across = (t: number) => lerp(band.leading, band.trailing, t);
  const down = (t: number) => lerp(band.top, band.bottom, t);
  const variant = r(5);
  const t = cycle(time, period, seed, index);

  switch (spec.motion) {
    case 'fall':
      return { ...still, x: across(r(0)) - t * 0.05, y: down(t), variant };
    case 'flutter':
      return {
        ...still,
        x: across(r(0)) + Math.sin(t * TAU * 2 + r(3) * TAU) * 0.06,
        y: down(t),
        quarterTurns: Math.floor(t * 8 + r(3) * 4) % 4,
        flipped: r(4) > 0.5,
        variant,
      };
    case 'drift':
      return { ...still, x: lerp(band.leading - 0.25, band.trailing + 0.25, t), y: down(r(3)), variant };
    case 'twinkle':
      return { ...still, x: across(r(0)), y: down(r(3)), opacity: twinkleOpacity(t), variant };
    case 'blink': {
      const wander = time / spec.wanderPeriod;
      const opacity = t < 0.5 ? 1 : t < 0.62 ? 0.4 : 0;
      return {
        ...still,
        x: across(r(0)) + Math.sin(wander * TAU + r(3) * TAU) * 0.05,
        y: down(r(4)) + Math.sin(wander * TAU * 1.4 + r(6) * TAU) * 0.04,
        opacity,
        variant,
      };
    }
    case 'flow':
      return { ...still, x: lerp(band.leading - 0.1, band.trailing + 0.1, t), y: down(r(3)), variant };
    case 'nod': {
      // Spread evenly along the row, a little jittered, each nodding on its own beat.
      const slot = (index + 0.5 + (r(0) - 0.5) * 0.6) / spec.count;
      const beat = Math.floor(time / period + r(1) * 2) % 2;
      return { ...still, x: across(slot), y: down(r(3)), shift: beat === 0 ? -1 : 1, variant };
    }
  }
}

/** Every sprite in a crowd, this frame. */
export function fieldPoses(spec: FieldSpec, time: number): SpritePose[] {
  return Array.from({ length: spec.count }, (_, index) => fieldPose(spec, index, time));
}

/** The quest's animal this frame. `flipped` means it's facing the other way from its art. */
export function critterPose(motion: CritterMotion, home: ScenePoint, period: number, time: number): SpritePose {
  const t = fract(time / period);
  const base = { ...still, x: home.x, y: home.y, variant: 0 };

  switch (motion) {
    case 'paddle': {
      const a = t * TAU;
      return { ...base, x: home.x + Math.sin(a) * 0.1, flipped: Math.cos(a) < 0, lift: Math.floor(time * 2) % 2 };
    }
    case 'hop': {
      // Sit for most of the cycle, then hop to the other side in a four-pixel arc.
      const side = Math.floor(time / period) % 2 === 0 ? -1 : 1;
      const hop = Math.max(0, (t - 0.78) / 0.22);
      const x = home.x + lerp(side, -side, hop) * 0.05;
      return { ...base, x, flipped: side > 0, lift: Math.round(Math.sin(hop * Math.PI) * 4) };
    }
    case 'peck': {
      const pecking = t < 0.35;
      return { ...base, shift: pecking && Math.floor(t * 40) % 2 === 0 ? -1 : 0 };
    }
    case 'orbit': {
      const a = t * TAU;
      return {
        ...base,
        x: home.x + Math.sin(a) * 0.36,
        y: home.y + Math.sin(a * 2) * 0.13,
        flipped: Math.cos(a) < 0,
        lift: Math.floor(time * 8) % 2,
      };
    }
    case 'perch':
      return { ...base, flipped: t > 0.6, lift: t > 0.3 && t < 0.4 ? 1 : 0 };
  }
}

/** A slow float in whole pixels, 0 → 1 → 2 → 1, for the badge hanging in the scene. */
export function floatLift(period: number, time: number): number {
  const step = Math.floor(fract(time / period) * 4);
  return step === 2 ? 2 : step % 2;
}
