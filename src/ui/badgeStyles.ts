import type { QuestTheme } from '../models/Quest';
import type { AssetName } from './assets';
import type { ColorToken } from './tokens';

/** Swift: `enum BadgeShape { case round, shield, scallop, hexagon, arch }` with an `Image` per layer. */
export type BadgeShape = 'round' | 'shield' | 'scallop' | 'hexagon' | 'arch';

export interface BadgeStyle {
  shape: BadgeShape;
  /** The rim's dyed twill. */
  tint: ColorToken;
  /** Stitch art sewn in the middle. */
  emblem: AssetName;
}

/**
 * How each quest's badge is embroidered. The shape says something about the quest: a round creek stone (a mallard),
 * a shield for the old oaks (an acorn woodpecker, their best-known tenant), a cloud-edged scallop for rain (the chorus
 * frog that calls after it), a honeycomb cell (a honeybee), an arched window at dusk (an owl).
 * Swift: `extension QuestTheme { var badgeStyle: BadgeStyle }`.
 */
export const badgeStyle: Record<QuestTheme, BadgeStyle> = {
  creek: { shape: 'round', tint: 'badgeCreek', emblem: 'stitchAnimalMallard' },
  oak: { shape: 'shield', tint: 'badgeOak', emblem: 'stitchAnimalAcornwoodpecker' },
  rain: { shape: 'scallop', tint: 'badgeRain', emblem: 'stitchAnimalChorusfrog' },
  pollinator: { shape: 'hexagon', tint: 'badgePollinator', emblem: 'stitchAnimalHoneybee' },
  dusk: { shape: 'arch', tint: 'badgeDusk', emblem: 'stitchAnimalOwl' },
};

/** The three template layers of each shape, bottom to top. */
export const badgeLayers: Record<BadgeShape, { rim: AssetName; field: AssetName; stitch: AssetName }> = {
  round: { rim: 'badgeRoundRim', field: 'badgeRoundField', stitch: 'badgeRoundStitch' },
  shield: { rim: 'badgeShieldRim', field: 'badgeShieldField', stitch: 'badgeShieldStitch' },
  scallop: { rim: 'badgeScallopRim', field: 'badgeScallopField', stitch: 'badgeScallopStitch' },
  hexagon: { rim: 'badgeHexagonRim', field: 'badgeHexagonField', stitch: 'badgeHexagonStitch' },
  arch: { rim: 'badgeArchRim', field: 'badgeArchField', stitch: 'badgeArchStitch' },
};
