import type { QuestTheme } from '../models/Quest';
import type { CritterMotion, FieldMotion, SceneBand, ScenePoint } from '../logic/sceneMotion';
import type { AssetName } from './assets';
import type { PixelLoop } from './motion';
import type { ColorToken } from './tokens';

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

/** The quest's animal, the same stitch art as on its badge, going about its business. */
export interface SceneCritter {
  asset: AssetName;
  motion: CritterMotion;
  home: ScenePoint;
  loop: PixelLoop;
  scale: number;
  /** The art faces left, so "facing the way it's moving" flips the other way. */
  artFacesLeft: boolean;
}

/** Back to front: sky, haze, `backdrop`, `skyFields`, far hills, ground, `props`, critter, the badge, `frontFields`. */
export interface QuestSceneRecipe {
  sky: ColorToken;
  haze: ColorToken;
  hills: ColorToken;
  ground: { asset: AssetName; tint: ColorToken };
  backdrop: SceneProp[];
  skyFields: SceneField[];
  props: SceneProp[];
  critter: SceneCritter;
  frontFields: SceneField[];
}

const band = (top: number, bottom: number, leading = 0, trailing = 1): SceneBand => ({ top, bottom, leading, trailing });

const prop = (asset: AssetName, tint: ColorToken, x: number, y: number, scale = 1, flipped = false): SceneProp => ({
  asset,
  tint,
  at: { x, y },
  scale,
  flipped,
});

const field = (
  asset: AssetName,
  tints: NonEmpty<ColorToken>,
  motion: FieldMotion,
  count: number,
  where: SceneBand,
  loop: PixelLoop,
  seed: number,
  options: { scales?: NonEmpty<number>; stem?: SceneField['stem'] } = {},
): SceneField => ({ asset, tints, scales: options.scales ?? [1], stem: options.stem ?? null, motion, count, band: where, loop, seed });

const clouds = (tint: ColorToken, count: number, seed: number, scales: NonEmpty<number> = [1, 0.67]) =>
  field('sceneCloud', [tint], 'drift', count, band(0.08, 0.34), 'drift', seed, { scales });

/**
 * Each quest's little world, drawn at the top of its page. The far hills and ground are the bottom 66 and 36 points
 * of a 240-point scene, so anything standing on the ground sits around y 0.85…0.95.
 * Swift: `extension QuestTheme { var scene: QuestSceneRecipe }`.
 */
export const questScenes: Record<QuestTheme, QuestSceneRecipe> = {
  // Strawberry Creek on a clear day: a mallard paddling among the reeds, light sliding down the water.
  creek: {
    sky: 'sceneSkyCreek',
    haze: 'sceneHazeCreek',
    hills: 'sceneHillCreek',
    ground: { asset: 'sceneWater', tint: 'sceneGroundCreek' },
    backdrop: [prop('sceneSun', 'sceneSun', 0.85, 0.19)],
    skyFields: [clouds('sceneCloud', 3, 11)],
    props: [prop('sceneReeds', 'sceneReed', 0.07, 0.83), prop('sceneReeds', 'sceneReed', 0.95, 0.85, 0.8, true)],
    critter: { asset: 'stitchAnimalMallard', motion: 'paddle', home: { x: 0.66, y: 0.9 }, loop: 'paddle', scale: 1, artFacesLeft: true },
    frontFields: [field('sceneRipple', ['sceneSparkle'], 'flow', 5, band(0.91, 0.98), 'flow', 3)],
  },
  // The first rains: grey clouds, rain in streaks, splashes in the grass and a chorus frog out enjoying it.
  rain: {
    sky: 'sceneSkyRain',
    haze: 'sceneHazeRain',
    hills: 'sceneHillRain',
    ground: { asset: 'sceneHillsNear', tint: 'sceneGroundRain' },
    backdrop: [],
    skyFields: [clouds('sceneStormCloud', 4, 7, [1.5, 1])],
    props: [prop('sceneReeds', 'sceneReed', 0.92, 0.84, 0.8)],
    critter: { asset: 'stitchAnimalChorusfrog', motion: 'hop', home: { x: 0.2, y: 0.89 }, loop: 'hop', scale: 1, artFacesLeft: false },
    frontFields: [
      field('sceneDrop', ['sceneDrop'], 'fall', 26, band(-0.05, 0.95), 'fall', 5),
      field('sceneSplash', ['sceneDrop'], 'twinkle', 6, band(0.93, 0.98, 0.04, 0.96), 'twinkle', 9),
    ],
  },
  // An old oak on a golden afternoon, an acorn woodpecker at work on its trunk, leaves coming down.
  oak: {
    sky: 'sceneSkyOak',
    haze: 'sceneHazeOak',
    hills: 'sceneHillOak',
    ground: { asset: 'sceneHillsNear', tint: 'sceneGroundOak' },
    backdrop: [prop('sceneSun', 'sceneSun', 0.84, 0.18)],
    skyFields: [clouds('sceneCloud', 2, 13)],
    props: [prop('sceneTree', 'sceneTree', 0.14, 0.69, 1.33)],
    critter: { asset: 'stitchAnimalAcornwoodpecker', motion: 'peck', home: { x: 0.175, y: 0.77 }, loop: 'peck', scale: 0.8, artFacesLeft: true },
    frontFields: [field('sceneLeaf', ['sceneLeafRust', 'sceneLeafGold'], 'flutter', 8, band(-0.06, 0.92, 0.02, 0.98), 'flutter', 21)],
  },
  // A meadow in bloom with a honeybee doing loops around the badge and pollen glinting in the air.
  pollinator: {
    sky: 'sceneSkyPollinator',
    haze: 'sceneHazePollinator',
    hills: 'sceneHillPollinator',
    ground: { asset: 'sceneHillsNear', tint: 'sceneGroundPollinator' },
    backdrop: [prop('sceneSun', 'sceneSun', 0.15, 0.18)],
    skyFields: [clouds('sceneCloud', 3, 17)],
    props: [],
    critter: { asset: 'stitchAnimalHoneybee', motion: 'orbit', home: { x: 0.5, y: 0.42 }, loop: 'orbit', scale: 0.8, artFacesLeft: true },
    frontFields: [
      field('sceneFlower', ['sceneBloomPink', 'sceneBloomGold', 'sceneSparkle'], 'nod', 9, band(0.87, 0.93, 0.03, 0.97), 'nod', 4, {
        stem: { asset: 'sceneStem', tint: 'sceneStem' },
      }),
      field('sceneSparkle', ['sceneBloomGold'], 'twinkle', 6, band(0.12, 0.7, 0.05, 0.95), 'twinkle', 31, { scales: [1, 0.67] }),
    ],
  },
  // Nightfall: a crescent moon, stars coming out, fireflies over the grass and an owl keeping watch from the oak.
  dusk: {
    sky: 'sceneSkyDusk',
    haze: 'sceneHazeDusk',
    hills: 'sceneHillDusk',
    ground: { asset: 'sceneHillsNear', tint: 'sceneGroundDusk' },
    backdrop: [prop('sceneMoon', 'sceneMoon', 0.16, 0.2)],
    skyFields: [field('sceneStar', ['sceneSparkle'], 'twinkle', 18, band(0.04, 0.6, 0.03, 0.97), 'twinkle', 2, { scales: [0.6, 0.4, 0.4] })],
    props: [prop('sceneTree', 'sceneGroundDusk', 0.86, 0.69, 1.33, true)],
    critter: { asset: 'stitchAnimalOwl', motion: 'perch', home: { x: 0.86, y: 0.5 }, loop: 'look', scale: 0.9, artFacesLeft: false },
    frontFields: [field('sceneSparkle', ['sceneFirefly'], 'blink', 8, band(0.6, 0.92, 0.04, 0.7), 'blink', 6, { scales: [0.67] })],
  },
};
