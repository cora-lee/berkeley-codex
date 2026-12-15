import type { PlantGlyph } from '../models/Species';
import type { AnimalGlyph } from '../models/Animal';
import type { AssetName } from './assets';
import { assets } from './assets';
import type { ColorToken } from './tokens';

export const stitchPlant: Record<PlantGlyph, AssetName> = {
  oak: 'stitchPlantOak',
  redwood: 'stitchPlantRedwood',
  palm: 'stitchPlantPalm',
  sage: 'stitchPlantSage',
  poppy: 'stitchPlantPoppy',
  oval: 'stitchPlantOval',
  maple: 'stitchPlantMaple',
  berry: 'stitchPlantBerry',
  ginkgo: 'stitchPlantGinkgo',
  iris: 'stitchPlantIris',
  lilac: 'stitchPlantLilac',
  yarrow: 'stitchPlantYarrow',
  redbud: 'stitchPlantRedbud',
  manzanita: 'stitchPlantManzanita',
  eucalyptus: 'stitchPlantEucalyptus',
  fuchsia: 'stitchPlantFuchsia',
  amanita: 'stitchPlantAmanita',
  deathcap: 'stitchPlantDeathcap',
  shaggymane: 'stitchPlantShaggymane',
  turkeytail: 'stitchPlantTurkeytail',
  sulphurshelf: 'stitchPlantSulphurshelf',
  moss: 'stitchPlantMoss',
  treemoss: 'stitchPlantTreemoss',
  lacelichen: 'stitchPlantLacelichen',
  sunburst: 'stitchPlantSunburst',
  greenshield: 'stitchPlantGreenshield',
  swordfern: 'stitchPlantSwordfern',
  maidenhair: 'stitchPlantMaidenhair',
  slimemold: 'stitchPlantSlimemold',
};

export const stitchAnimal: Record<AnimalGlyph, AssetName> = {
  raccoon: 'stitchAnimalRaccoon',
  squirrel: 'stitchAnimalSquirrel',
  crow: 'stitchAnimalCrow',
  turkey: 'stitchAnimalTurkey',
  deer: 'stitchAnimalDeer',
  hummingbird: 'stitchAnimalHummingbird',
  owl: 'stitchAnimalOwl',
  skunk: 'stitchAnimalSkunk',
  bear: 'stitchAnimalBear',
  graysquirrel: 'stitchAnimalGraysquirrel',
  stellersjay: 'stitchAnimalStellersjay',
  scrubjay: 'stitchAnimalScrubjay',
  mallard: 'stitchAnimalMallard',
  fencelizard: 'stitchAnimalFencelizard',
  junco: 'stitchAnimalJunco',
  opossum: 'stitchAnimalOpossum',
  redtailedhawk: 'stitchAnimalRedtailedhawk',
  coyote: 'stitchAnimalCoyote',
  bananaslug: 'stitchAnimalBananaslug',
  towhee: 'stitchAnimalTowhee',
  bluebird: 'stitchAnimalBluebird',
  dove: 'stitchAnimalDove',
  chorusfrog: 'stitchAnimalChorusfrog',
  bushtit: 'stitchAnimalBushtit',
  monarch: 'stitchAnimalMonarch',
  screechowl: 'stitchAnimalScreechowl',
  coopershawk: 'stitchAnimalCoopershawk',
  phoebe: 'stitchAnimalPhoebe',
  acornwoodpecker: 'stitchAnimalAcornwoodpecker',
  titmouse: 'stitchAnimalTitmouse',
  goldfinch: 'stitchAnimalGoldfinch',
  starling: 'stitchAnimalStarling',
  sparrow: 'stitchAnimalSparrow',
  pigeon: 'stitchAnimalPigeon',
  alligatorlizard: 'stitchAnimalAlligatorlizard',
  honeybee: 'stitchAnimalHoneybee',
  brushrabbit: 'stitchAnimalBrushrabbit',
};

/** Stitch art for the `sunset` account. */
export const stitchSunset: AssetName = 'stitchSkySunset';

/** Stitch art scaled so its wider side is `size`. */
export function stitchArt(name: AssetName, size: number): GlyphArt {
  return { name, scale: size / Math.max(assets[name].width, assets[name].height) };
}

/** Monochrome dither art that exists in Figma. Glyphs without one fall back to their stitch plant. */
const ditherPlant: Partial<Record<PlantGlyph, AssetName[]>> = {
  oak: ['ditherPlantOakSmall', 'ditherPlantOak'],
  poppy: ['ditherPlantPoppySmall'],
  palm: ['ditherPlantPalm'],
};

export interface GlyphArt {
  name: AssetName;
  scale: number;
}

/** Picks the closest-sized dither asset for a glyph and the scale needed to reach `targetWidth`. */
export function plantArt(glyph: PlantGlyph, targetWidth: number): GlyphArt {
  const candidates = ditherPlant[glyph] ?? [stitchPlant[glyph]];
  const best = candidates.reduce((a, b) =>
    Math.abs(assets[a].width - targetWidth) <= Math.abs(assets[b].width - targetWidth) ? a : b,
  );
  return { name: best, scale: targetWidth / assets[best].width };
}

/** A plant's cross-stitch art scaled to a height, keeping its stitches' proportions. */
export function stitchPlantArt(glyph: PlantGlyph, targetHeight: number): GlyphArt {
  const name = stitchPlant[glyph];
  return { name, scale: targetHeight / assets[name].height };
}

/** Ring color for a glyph's map pin. Swift: `extension PlantGlyph { var tint: Color }`. */
export const glyphTint: Record<PlantGlyph, ColorToken> = {
  oak: 'glyphOak',
  redwood: 'glyphRedwood',
  palm: 'glyphPalm',
  sage: 'glyphSage',
  poppy: 'glyphPoppy',
  oval: 'glyphOval',
  maple: 'glyphMaple',
  berry: 'glyphBerry',
  ginkgo: 'glyphGinkgo',
  iris: 'glyphIris',
  lilac: 'glyphLilac',
  yarrow: 'glyphYarrow',
  redbud: 'glyphRedbud',
  manzanita: 'glyphManzanita',
  eucalyptus: 'glyphEucalyptus',
  fuchsia: 'glyphFuchsia',
  amanita: 'glyphAmanita',
  deathcap: 'glyphDeathcap',
  shaggymane: 'glyphShaggymane',
  turkeytail: 'glyphTurkeytail',
  sulphurshelf: 'glyphSulphurshelf',
  moss: 'glyphMoss',
  treemoss: 'glyphTreemoss',
  lacelichen: 'glyphLacelichen',
  sunburst: 'glyphSunburst',
  greenshield: 'glyphGreenshield',
  swordfern: 'glyphSwordfern',
  maidenhair: 'glyphMaidenhair',
  slimemold: 'glyphSlimemold',
};
