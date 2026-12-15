import type { DayPhase, SkyCondition, TodaySky } from '../models/Seasonality';
import type { ColorToken } from './tokens';
import { band, clouds, field, prop, type SceneCritter, type SceneField, type SceneProp, type SceneRecipe } from './sceneRecipe';

const isWet = (sky: SkyCondition) => sky === 'drizzle' || sky === 'rain';
const isOvercast = (sky: SkyCondition) => sky !== 'clear';
const isDark = (phase: DayPhase) => phase === 'night';

const skyTint: Record<DayPhase, { sky: ColorToken; haze: ColorToken }> = {
  dawn: { sky: 'todaySkyDawn', haze: 'todayHazeDawn' },
  day: { sky: 'todaySkyDay', haze: 'todayHazeDay' },
  dusk: { sky: 'todaySkyDusk', haze: 'todayHazeDusk' },
  night: { sky: 'todaySkyNight', haze: 'todayHazeNight' },
};

const seasonTint: Record<TodaySky['season'], { hills: ColorToken; ground: ColorToken }> = {
  firstRains: { hills: 'todayHillFirstRains', ground: 'todayGroundFirstRains' },
  rainySeason: { hills: 'todayHillRainy', ground: 'todayGroundRainy' },
  wildflowerSeason: { hills: 'todayHillWildflower', ground: 'todayGroundWildflower' },
  drySeason: { hills: 'todayHillDry', ground: 'todayGroundDry' },
};

/** Who's out: an owl after dark, a frog in the wet, otherwise someone typical of the season. */
function critter({ sky, dayPhase, season }: TodaySky): SceneCritter {
  if (dayPhase === 'dusk' || dayPhase === 'night') {
    return { asset: 'stitchAnimalScreechowl', motion: 'perch', home: { x: 0.92, y: 0.28 }, loop: 'look', scale: 0.8, artFacesLeft: false };
  }
  if (isWet(sky)) {
    return { asset: 'stitchAnimalChorusfrog', motion: 'hop', home: { x: 0.62, y: 0.86 }, loop: 'hop', scale: 0.9, artFacesLeft: false };
  }
  switch (season) {
    case 'rainySeason':
      return { asset: 'stitchAnimalBananaslug', motion: 'paddle', home: { x: 0.6, y: 0.88 }, loop: 'paddle', scale: 0.9, artFacesLeft: true };
    case 'firstRains':
      return { asset: 'stitchAnimalBrushrabbit', motion: 'hop', home: { x: 0.62, y: 0.85 }, loop: 'hop', scale: 0.9, artFacesLeft: true };
    case 'wildflowerSeason':
      return { asset: 'stitchAnimalMonarch', motion: 'orbit', home: { x: 0.6, y: 0.45 }, loop: 'orbit', scale: 0.7, artFacesLeft: true };
    case 'drySeason':
      return { asset: 'stitchAnimalFencelizard', motion: 'paddle', home: { x: 0.6, y: 0.88 }, loop: 'paddle', scale: 0.9, artFacesLeft: true };
  }
}

/**
 * The sun or moon, where it sits at this time of day. Hidden behind the clouds when it's wet or foggy, except the
 * setting sun at dusk, which slips in low under the cloud deck (the feed's sunset call).
 */
function backdrop({ sky, dayPhase }: TodaySky): SceneProp[] {
  if (sky === 'fog' || (isWet(sky) && dayPhase !== 'dusk')) return [];
  switch (dayPhase) {
    case 'dawn':
      return [prop('sceneSun', 'sceneSun', 0.8, 0.5, 1.2)];
    case 'day':
      return [prop('sceneSun', 'sceneSun', 0.8, 0.24)];
    case 'dusk':
      return [prop('sceneSun', 'sceneSun', 0.74, 0.52, 1.2)];
    case 'night':
      return [prop('sceneMoon', 'sceneMoon', 0.74, 0.24)];
  }
}

function skyFields({ sky, dayPhase }: TodaySky): SceneField[] {
  const stars: SceneField[] =
    isDark(dayPhase) && !isWet(sky) && sky !== 'fog'
      ? [field('sceneStar', ['sceneSparkle'], 'twinkle', 12, band(0.06, 0.45, 0.45, 0.98), 'twinkle', 8, { scales: [0.6, 0.4, 0.4] })]
      : [];
  const cloudTint: ColorToken = isWet(sky) || isDark(dayPhase) ? 'sceneStormCloud' : 'sceneCloud';
  const cloudCount = sky === 'clear' ? 2 : sky === 'rain' ? 5 : 4;
  return [...stars, clouds(cloudTint, cloudCount, 19, sky === 'clear' ? [1, 0.67] : [1.5, 1])];
}

function frontFields({ sky }: TodaySky): SceneField[] {
  switch (sky) {
    case 'drizzle':
      return [field('sceneDrop', ['sceneDrop'], 'fall', 12, band(-0.05, 0.95), 'fall', 5)];
    case 'rain':
      return [
        field('sceneDrop', ['sceneDrop'], 'fall', 30, band(-0.05, 0.95), 'fall', 5),
        field('sceneSplash', ['sceneDrop'], 'twinkle', 5, band(0.9, 0.97, 0.04, 0.96), 'twinkle', 9),
      ];
    case 'fog':
      return [field('sceneCloud', ['todayFog'], 'drift', 5, band(0.7, 0.94), 'drift', 23, { scales: [1.5, 1, 1.2] })];
    case 'clear':
    case 'cloudy':
      return [];
  }
}

/**
 * Today on campus as a little pixel scene for the top of the feed: the sky by time of day (grey when overcast), the
 * hills by season, rain, drizzle or fog as it is, and an animal that would be out in it.
 * Drawn 128 points tall: the far hills fill the bottom half, so anything on the ground sits around y 0.85…0.9.
 * Swift: `extension TodaySky { var scene: SceneRecipe }`.
 */
export function todayScene(today: TodaySky): SceneRecipe {
  const { sky, dayPhase, season } = today;
  const tint = skyTint[dayPhase];
  const overcastDay = isOvercast(sky) && (dayPhase === 'day' || dayPhase === 'dawn');
  const land = isDark(dayPhase) ? { hills: 'sceneHillDusk' as const, ground: 'sceneGroundDusk' as const } : seasonTint[season];
  return {
    sky: overcastDay ? 'todaySkyOvercast' : tint.sky,
    haze: overcastDay ? 'todayHazeOvercast' : tint.haze,
    hills: land.hills,
    ground: { asset: 'sceneHillsNear', tint: land.ground },
    backdrop: backdrop(today),
    skyFields: skyFields(today),
    props: [prop('sceneTree', isDark(dayPhase) ? 'sceneGroundDusk' : 'sceneTree', 0.92, 0.55)],
    critter: critter(today),
    frontFields: frontFields(today),
  };
}
