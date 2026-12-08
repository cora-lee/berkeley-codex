// Asset catalog. Each entry maps 1:1 to an Xcode asset (Assets.xcassets/<name>).
// `template: true` = monochrome art rendered with `.renderingMode(.template)` so it follows the color scheme.

export interface AssetDescriptor {
  src: string;
  width: number;
  height: number;
  template: boolean;
  /** Black/white dither art that needs a dark-appearance variant. */
  invertsInDark: boolean;
}

const asset = (file: string, width: number, height: number, template = false, invertsInDark = false): AssetDescriptor => ({
  src: `${import.meta.env.BASE_URL}assets/${file}`,
  width,
  height,
  template,
  invertsInDark,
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
  iconProfile: asset('icon-profile.svg', 22, 22, true),
  iconShare: asset('icon-share.svg', 20, 20, true),
  iconSpin: asset('icon-spin.svg', 18, 18, true),

  skyPixels: asset('sky-pixels.svg', 393, 140, false, true),
  groundDither: asset('ground-dither.svg', 345, 350, false, true),
  pixelClouds: asset('pixel-clouds.svg', 345, 350, false, true),
  illustrationOak: asset('illustration-oak.svg', 130, 173, true),

  ditherPlantOakSmall: asset('dither-plant-oak-small.svg', 16, 21.3333, true),
  ditherPlantPoppySmall: asset('dither-plant-poppy-small.svg', 16, 21.3333, true),
  ditherPlantOak: asset('dither-plant-oak.svg', 30, 40, true),
  ditherPlantPalm: asset('dither-plant-palm.svg', 90, 120, true),
  ditherFill: asset('dither-fill-analysis.svg', 214, 6, false, true),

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
  /** The `sunset` account's avatar: a half sun on the bay, in the same cross-stitch grid. */
  stitchSkySunset: asset('stitch-sky-sunset.svg', 44, 36),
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
} satisfies Record<string, AssetDescriptor>;

export type AssetName = keyof typeof assets;
