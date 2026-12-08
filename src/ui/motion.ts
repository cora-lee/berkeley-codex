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
