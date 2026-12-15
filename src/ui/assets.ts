// Asset catalog. Each entry maps 1:1 to an Xcode asset (Assets.xcassets/<name>).
// `template: true` = monochrome art rendered with `.renderingMode(.template)` so it takes its tint from a color token.

export interface AssetDescriptor {
  src: string;
  width: number;
  height: number;
  template: boolean;
}

const asset = (file: string, width: number, height: number, template = false): AssetDescriptor => ({
  src: `${import.meta.env.BASE_URL}assets/${file}`,
  width,
  height,
  template,
});

export const assets = {
  battery: asset('battery.svg', 26, 12, true),
  iconAdd: asset('icon-add.svg', 24, 24, true),
  iconCamera: asset('icon-camera.svg', 20, 20, true),
  iconGrid: asset('icon-grid.svg', 22, 22, true),
  iconBack: asset('icon-back.svg', 18, 18, true),
  iconBookmark: asset('icon-bookmark.svg', 20, 20, true),
  /** Derived from iconBookmark (same path, filled) — no filled state exists in Figma. */
  iconBookmarkFill: asset('icon-bookmark-fill.svg', 20, 20, true),
  /** Derived from iconHeart (same path, filled) — no filled state exists in Figma. */
  iconHeartFill: asset('icon-heart-fill.svg', 20, 20, true),
  iconCheck: asset('icon-check.svg', 18, 18, true),
  iconClose: asset('icon-close.svg', 12, 12, true),
  iconComment: asset('icon-comment.svg', 20, 20, true),
  iconDots: asset('icon-dots.svg', 20, 20, true),
  iconFeed: asset('icon-feed.svg', 22, 22, true),
  iconFlash: asset('icon-flash.svg', 24, 24, true),
  iconGallery: asset('icon-gallery.svg', 24, 24, true),
  iconHeart: asset('icon-heart.svg', 20, 20, true),
  iconInfo: asset('icon-info.svg', 16, 16, true),
  iconTag: asset('icon-tag.svg', 16, 16, true),
  /** Sprout. Marks "more plants in this photo". SF Symbol stand-in: `leaf`. */
  iconSprout: asset('icon-sprout.svg', 16, 16, true),
  iconChevron: asset('icon-chevron.svg', 8, 12, true),
  /** SF Symbol stand-in: `chevron.left`. */
  iconChevronLeft: asset('icon-chevron-left.svg', 8, 12, true),
  /** Events tab: a calendar page with a sprout. SF Symbol stand-in: `calendar`. */
  iconCalendar: asset('icon-calendar.svg', 22, 22, true),
  iconMap: asset('icon-map.svg', 22, 22, true),
  iconPin: asset('icon-pin.svg', 20, 20, true),
  iconProfile: asset('icon-profile.svg', 22, 22, true),
  iconShare: asset('icon-share.svg', 20, 20, true),
  iconSpin: asset('icon-spin.svg', 18, 18, true),
  /** Opens Settings from the profile. SF Symbol stand-in: `gearshape`. */
  iconSettings: asset('icon-settings.svg', 20, 20, true),

  skyPixels: asset('sky-pixels.svg', 393, 140),
  groundDither: asset('ground-dither.svg', 345, 350),
  pixelClouds: asset('pixel-clouds.svg', 345, 350),
  illustrationOak: asset('illustration-oak.svg', 130, 173, true),

  ditherPlantOakSmall: asset('dither-plant-oak-small.svg', 16, 21.3333, true),
  ditherPlantPoppySmall: asset('dither-plant-poppy-small.svg', 16, 21.3333, true),
  ditherPlantOak: asset('dither-plant-oak.svg', 30, 40, true),
  ditherPlantPalm: asset('dither-plant-palm.svg', 90, 120, true),
  ditherFill: asset('dither-fill-analysis.svg', 214, 6),

  stitchGround: asset('stitch-ground.svg', 54, 64),
  stitchPlantOak: asset('stitch-plant-oak.svg', 32, 42.7),
  stitchPlantRedwood: asset('stitch-plant-redwood.svg', 32, 42.7),
  stitchPlantPalm: asset('stitch-plant-palm.svg', 32, 42.7),
  stitchPlantSage: asset('stitch-plant-sage.svg', 32, 42.7),
  stitchPlantPoppy: asset('stitch-plant-poppy.svg', 32, 42.7),
  stitchPlantOval: asset('stitch-plant-oval.svg', 32, 42.7),
  stitchPlantMaple: asset('stitch-plant-maple.svg', 32, 42.7),
  stitchPlantBerry: asset('stitch-plant-berry.svg', 32, 42.7),
  stitchPlantGinkgo: asset('stitch-plant-ginkgo.svg', 32, 42.7),
  stitchPlantIris: asset('stitch-plant-iris.svg', 32, 42.7),
  stitchPlantLilac: asset('stitch-plant-lilac.svg', 32, 42.7),
  stitchPlantYarrow: asset('stitch-plant-yarrow.svg', 32, 42.7),
  stitchPlantRedbud: asset('stitch-plant-redbud.svg', 32, 42.7),
  stitchPlantManzanita: asset('stitch-plant-manzanita.svg', 32, 42.7),
  stitchPlantEucalyptus: asset('stitch-plant-eucalyptus.svg', 32, 42.7),
  stitchPlantFuchsia: asset('stitch-plant-fuchsia.svg', 32, 42.7),
  /** Built by scripts/build-plant-stitches.mjs: fungi, mosses, lichens, ferns, slime mold on the plant canvas. */
  stitchPlantAmanita: asset('stitch-plant-amanita.svg', 32, 42.7),
  stitchPlantDeathcap: asset('stitch-plant-deathcap.svg', 32, 42.7),
  stitchPlantShaggymane: asset('stitch-plant-shaggymane.svg', 32, 42.7),
  stitchPlantTurkeytail: asset('stitch-plant-turkeytail.svg', 32, 42.7),
  stitchPlantSulphurshelf: asset('stitch-plant-sulphurshelf.svg', 32, 42.7),
  stitchPlantMoss: asset('stitch-plant-moss.svg', 32, 42.7),
  stitchPlantTreemoss: asset('stitch-plant-treemoss.svg', 32, 42.7),
  stitchPlantLacelichen: asset('stitch-plant-lacelichen.svg', 32, 42.7),
  stitchPlantSunburst: asset('stitch-plant-sunburst.svg', 32, 42.7),
  stitchPlantGreenshield: asset('stitch-plant-greenshield.svg', 32, 42.7),
  stitchPlantSwordfern: asset('stitch-plant-swordfern.svg', 32, 42.7),
  stitchPlantMaidenhair: asset('stitch-plant-maidenhair.svg', 32, 42.7),
  stitchPlantSlimemold: asset('stitch-plant-slimemold.svg', 32, 42.7),
  /** Built by scripts/build-animal-stitches.mjs: the plant stitch on a shared 22x18 cell canvas. */
  stitchAnimalRaccoon: asset('stitch-animal-raccoon.svg', 44, 36),
  stitchAnimalSquirrel: asset('stitch-animal-squirrel.svg', 44, 36),
  stitchAnimalCrow: asset('stitch-animal-crow.svg', 44, 36),
  stitchAnimalTurkey: asset('stitch-animal-turkey.svg', 44, 36),
  stitchAnimalDeer: asset('stitch-animal-deer.svg', 44, 36),
  stitchAnimalHummingbird: asset('stitch-animal-hummingbird.svg', 44, 36),
  stitchAnimalOwl: asset('stitch-animal-owl.svg', 44, 36),
  stitchAnimalSkunk: asset('stitch-animal-skunk.svg', 44, 36),
  stitchAnimalBear: asset('stitch-animal-bear.svg', 44, 36),
  stitchAnimalGraysquirrel: asset('stitch-animal-graysquirrel.svg', 44, 36),
  stitchAnimalStellersjay: asset('stitch-animal-stellersjay.svg', 44, 36),
  stitchAnimalScrubjay: asset('stitch-animal-scrubjay.svg', 44, 36),
  stitchAnimalMallard: asset('stitch-animal-mallard.svg', 44, 36),
  stitchAnimalFencelizard: asset('stitch-animal-fencelizard.svg', 44, 36),
  stitchAnimalJunco: asset('stitch-animal-junco.svg', 44, 36),
  stitchAnimalOpossum: asset('stitch-animal-opossum.svg', 44, 36),
  stitchAnimalRedtailedhawk: asset('stitch-animal-redtailedhawk.svg', 44, 36),
  stitchAnimalCoyote: asset('stitch-animal-coyote.svg', 44, 36),
  stitchAnimalBananaslug: asset('stitch-animal-bananaslug.svg', 44, 36),
  stitchAnimalTowhee: asset('stitch-animal-towhee.svg', 44, 36),
  stitchAnimalBluebird: asset('stitch-animal-bluebird.svg', 44, 36),
  stitchAnimalDove: asset('stitch-animal-dove.svg', 44, 36),
  stitchAnimalChorusfrog: asset('stitch-animal-chorusfrog.svg', 44, 36),
  stitchAnimalBushtit: asset('stitch-animal-bushtit.svg', 44, 36),
  stitchAnimalMonarch: asset('stitch-animal-monarch.svg', 44, 36),
  stitchAnimalScreechowl: asset('stitch-animal-screechowl.svg', 44, 36),
  stitchAnimalCoopershawk: asset('stitch-animal-coopershawk.svg', 44, 36),
  stitchAnimalPhoebe: asset('stitch-animal-phoebe.svg', 44, 36),
  stitchAnimalAcornwoodpecker: asset('stitch-animal-acornwoodpecker.svg', 44, 36),
  stitchAnimalTitmouse: asset('stitch-animal-titmouse.svg', 44, 36),
  stitchAnimalGoldfinch: asset('stitch-animal-goldfinch.svg', 44, 36),
  stitchAnimalStarling: asset('stitch-animal-starling.svg', 44, 36),
  stitchAnimalSparrow: asset('stitch-animal-sparrow.svg', 44, 36),
  stitchAnimalPigeon: asset('stitch-animal-pigeon.svg', 44, 36),
  stitchAnimalAlligatorlizard: asset('stitch-animal-alligatorlizard.svg', 44, 36),
  stitchAnimalHoneybee: asset('stitch-animal-honeybee.svg', 44, 36),
  stitchAnimalBrushrabbit: asset('stitch-animal-brushrabbit.svg', 44, 36),
  /** The `sunset` account's avatar: a half sun on the bay, in the same cross-stitch grid. */
  stitchSkySunset: asset('stitch-sky-sunset.svg', 44, 36),

  // Embroidered quest badges, built by scripts/build-badge-patches.mjs. Three tinted layers per shape.
  badgeRoundRim: asset('badge-round-rim.svg', 100, 100, true),
  badgeRoundField: asset('badge-round-field.svg', 100, 100, true),
  badgeRoundStitch: asset('badge-round-stitch.svg', 100, 100, true),
  badgeShieldRim: asset('badge-shield-rim.svg', 100, 100, true),
  badgeShieldField: asset('badge-shield-field.svg', 100, 100, true),
  badgeShieldStitch: asset('badge-shield-stitch.svg', 100, 100, true),
  badgeScallopRim: asset('badge-scallop-rim.svg', 100, 100, true),
  badgeScallopField: asset('badge-scallop-field.svg', 100, 100, true),
  badgeScallopStitch: asset('badge-scallop-stitch.svg', 100, 100, true),
  badgeHexagonRim: asset('badge-hexagon-rim.svg', 100, 100, true),
  badgeHexagonField: asset('badge-hexagon-field.svg', 100, 100, true),
  badgeHexagonStitch: asset('badge-hexagon-stitch.svg', 100, 100, true),
  badgeArchRim: asset('badge-arch-rim.svg', 100, 100, true),
  badgeArchField: asset('badge-arch-field.svg', 100, 100, true),
  badgeArchStitch: asset('badge-arch-stitch.svg', 100, 100, true),
  // Quest page scene: one-colour pixel sprites (3 pt per art pixel), tinted from tokens. scripts/build-quest-scenes.mjs
  sceneSun: asset('scene-sun.svg', 33, 33, true),
  sceneMoon: asset('scene-moon.svg', 27, 27, true),
  sceneStar: asset('scene-star.svg', 15, 15, true),
  sceneSparkle: asset('scene-sparkle.svg', 9, 9, true),
  sceneCloud: asset('scene-cloud.svg', 48, 18, true),
  sceneDrop: asset('scene-drop.svg', 3, 9, true),
  sceneSplash: asset('scene-splash.svg', 15, 6, true),
  sceneLeaf: asset('scene-leaf.svg', 18, 18, true),
  sceneRipple: asset('scene-ripple.svg', 21, 6, true),
  sceneFlower: asset('scene-flower.svg', 15, 15, true),
  sceneStem: asset('scene-stem.svg', 9, 15, true),
  sceneReeds: asset('scene-reeds.svg', 27, 42, true),
  sceneTree: asset('scene-tree.svg', 63, 60, true),
  sceneHillsFar: asset('scene-hills-far.svg', 345, 66, true),
  sceneHillsNear: asset('scene-hills-near.svg', 345, 36, true),
  sceneWater: asset('scene-water.svg', 345, 30, true),
  sceneHaze: asset('scene-haze.svg', 345, 84, true),
  unknownTexture: asset('unknown-texture.svg', 53.8333, 64, true),

  photoCoastLiveOak: asset('photo-coast-live-oak.jpg', 1280, 960),
  photoCaliforniaPoppy: asset('photo-california-poppy.jpg', 1280, 1154),
  photoViewfinder: asset('photo-viewfinder.jpg', 1280, 1015),

  vignetteDither: asset('vignette-dither.svg', 361, 520),
  brackets: asset('brackets.svg', 361, 520),
  focusRing: asset('focus-ring.png', 201, 201),
  shutterRing: asset('shutter-ring.svg', 76, 76, true),
  shutter: asset('shutter.svg', 62, 62, true),
  scannedPixels: asset('scanned-pixels.svg', 361, 236),

  haloDither: asset('halo-dither.svg', 250, 250, true),
  resultRing: asset('result-ring.png', 184, 184),
  /**
   * EXPLORATION (quests on the map): the hand-painted campus map from Figma "MAP VIEW" ("image 6"), cropped to the map.
   * Not to survey scale: place things on it with `toArtPoint` in src/logic/illustratedMap.ts.
   */
  campusIllustration: asset('campus-illustrated.jpg', 1404, 823),
} satisfies Record<string, AssetDescriptor>;

export type AssetName = keyof typeof assets;
