import type { CritterMotion, FieldMotion, SceneBand, ScenePoint } from '../logic/sceneMotion';
import type { AssetName } from './assets';
import type { PixelLoop } from './motion';
import type { ColorToken } from './tokens';

// The pieces a pixel scene is made of, shared by the quest scenes and the feed's today scene.
// Swift: plain structs; `PixelScene` draws one.

/** A list with at least one entry. Swift: a non-optional first element plus the rest. */
export type NonEmpty<T> = [T, ...T[]];

/** A sprite that stays put: the sun, a tree, a clump of reeds. */
export interface SceneProp {
  asset: AssetName;
  tint: ColorToken;
  at: ScenePoint;
  scale: number;
  flipped: boolean;
}

/** A crowd of the same sprite moving together: rain, leaves, stars. */
export interface SceneField {
  asset: AssetName;
  /** Each sprite takes one of these, picked by its `variant`. */
  tints: NonEmpty<ColorToken>;
  /** Sizes to pick from the same way, as multiples of the art's size. */
  scales: NonEmpty<number>;
  /** Flowers stand on a stem drawn under the head. */
  stem: { asset: AssetName; tint: ColorToken } | null;
  motion: FieldMotion;
  count: number;
  band: SceneBand;
  loop: PixelLoop;
  seed: number;
}

/** An animal in the scene, in stitch art, going about its business. */
export interface SceneCritter {
  asset: AssetName;
  motion: CritterMotion;
  home: ScenePoint;
  loop: PixelLoop;
  scale: number;
  /** The art faces left, so "facing the way it's moving" flips the other way. */
  artFacesLeft: boolean;
}

/** Back to front: sky, haze, `backdrop`, `skyFields`, far hills, ground, `props`, critter, whatever hangs in the middle (a badge, a label), `frontFields`. */
export interface SceneRecipe {
  sky: ColorToken;
  haze: ColorToken;
  hills: ColorToken;
  ground: { asset: AssetName; tint: ColorToken };
  backdrop: SceneProp[];
  skyFields: SceneField[];
  props: SceneProp[];
  /** Null for a scene with no animal in it. */
  critter: SceneCritter | null;
  frontFields: SceneField[];
}

export const band = (top: number, bottom: number, leading = 0, trailing = 1): SceneBand => ({ top, bottom, leading, trailing });

export const prop = (asset: AssetName, tint: ColorToken, x: number, y: number, scale = 1, flipped = false): SceneProp => ({
  asset,
  tint,
  at: { x, y },
  scale,
  flipped,
});

export const field = (
  asset: AssetName,
  tints: NonEmpty<ColorToken>,
  motion: FieldMotion,
  count: number,
  where: SceneBand,
  loop: PixelLoop,
  seed: number,
  options: { scales?: NonEmpty<number>; stem?: SceneField['stem'] } = {},
): SceneField => ({ asset, tints, scales: options.scales ?? [1], stem: options.stem ?? null, motion, count, band: where, loop, seed });

export const clouds = (tint: ColorToken, count: number, seed: number, scales: NonEmpty<number> = [1, 0.67]) =>
  field('sceneCloud', [tint], 'drift', count, band(0.08, 0.34), 'drift', seed, { scales });
