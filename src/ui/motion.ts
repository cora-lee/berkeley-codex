/** Mirrors SwiftUI `.spring(response:dampingFraction:)`. */
export interface Spring {
  response: number;
  dampingFraction: number;
}

export const springs = {
  /** Button presses, toggles. */
  snappy: { response: 0.25, dampingFraction: 0.7 },
  /** Default UI movement: tab pill, chips. */
  smooth: { response: 0.4, dampingFraction: 0.85 },
  /** Paging between photos: settles quickly without overshoot, like `TabView` paging. */
  pager: { response: 0.35, dampingFraction: 0.9 },
  /** Navigation push / pop. */
  navigation: { response: 0.45, dampingFraction: 0.92 },
  /** Sheet / full screen cover presentation. */
  presentation: { response: 0.5, dampingFraction: 0.9 },
  /** Playful pops: like heart, new entry badge. */
  bouncy: { response: 0.35, dampingFraction: 0.5 },
  /** Content arriving: tab content, grid tiles, map card. */
  reveal: { response: 0.5, dampingFraction: 0.88 },
  /** Collection card rising into view: a little settle, no wobble. */
  card: { response: 0.55, dampingFraction: 0.78 },
  /** Slow ambient drift: illustrations returning to rest. */
  gentle: { response: 0.8, dampingFraction: 0.6 },
} satisfies Record<string, Spring>;

export type SpringToken = keyof typeof springs;

export interface SpringTransition {
  type: 'spring';
  stiffness: number;
  damping: number;
  mass: number;
}

/** Converts a SwiftUI spring (mass = 1) into Framer Motion stiffness / damping. */
export function spring(token: SpringToken): SpringTransition {
  const { response, dampingFraction } = springs[token];
  const stiffness = Math.pow((2 * Math.PI) / response, 2);
  const damping = (4 * Math.PI * dampingFraction) / response;
  return { type: 'spring', stiffness, damping, mass: 1 };
}

/**
 * Ambient pixel scenes (the quest page's little diorama). These aren't responses to a touch, so they aren't springs:
 * they tick like a sprite sheet, a few frames a second, which is what makes them read as pixel art.
 * Swift: `TimelineView(.periodic(from: .now, by: 1 / framesPerSecond)) { context in … }`, every pose a pure function
 * of `context.date`. Under Reduce Motion the scene holds still (`@Environment(\.accessibilityReduceMotion)`).
 */
export const pixelScene = {
  framesPerSecond: 8,
  /** Seconds for one full cycle of each kind of movement. */
  loops: {
    /** A raindrop from the top of the scene to the ground. */
    fall: 1.1,
    /** A leaf tumbling the whole way down. */
    flutter: 9,
    /** A cloud crossing the sky. */
    drift: 42,
    /** A star dimming and coming back. */
    twinkle: 2.4,
    /** A firefly's glow, and how long it takes to wander around its spot. */
    blink: 1.8,
    wander: 11,
    /** Ripples sliding down the creek. */
    flow: 7,
    /** Flowers nodding, the badge floating. */
    nod: 2,
    float: 2.6,
    /** A duck paddling to and fro, a frog's wait between hops, a woodpecker's burst of pecks, a bee's figure eight. */
    paddle: 16,
    hop: 3.2,
    peck: 2.4,
    orbit: 9,
    /** An owl looking one way, then the other. */
    look: 5,
  },
} as const;

export type PixelLoop = keyof typeof pixelScene.loops;
