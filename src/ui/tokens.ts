// Single source of truth for design tokens. Later used to generate Swift equivalents
// (Color assets, Font extensions, a `Spacing` / `Radius` / `Metrics` enum).

export type ColorScheme = 'light' | 'dark';

export type ColorToken =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'background'
  /** Cards, buttons and pins that sit on the screen background. */
  | 'surface'
  | 'secondaryBackground'
  | 'accent'
  | 'onAccent'
  | 'separator'
  | 'destructive'
  /** Native / healthy plant status. Figma: Accent/Botanical Green. */
  | 'botanical'
  | 'botanicalBackground'
  /** Invasive species warnings. */
  | 'invasive'
  | 'invasiveBackground'
  /** Plant care reports (dry, wilting or damaged plants). */
  | 'care'
  | 'careBackground'
  | 'overlayText'
  /** Dark wash behind text that sits on a photo. */
  | 'scrim'
  /** Behind a full screen collection card. */
  | 'cardScrim'
  | 'clear'
  // Campus map (3D scene and its annotations).
  | 'mapGround'
  | 'mapLawn'
  | 'mapWoods'
  | 'mapRoad'
  | 'mapWalkway'
  | 'mapRoof'
  | 'mapWall'
  | 'mapWater'
  | 'userLocation'
  | 'mystery'
  | 'sparkle'
  // Pin ring per plant glyph.
  | 'glyphOak'
  | 'glyphRedwood'
  | 'glyphPalm'
  | 'glyphSage'
  | 'glyphPoppy'
  | 'glyphOval'
  | 'glyphMaple'
  | 'glyphBerry'
  | 'glyphGinkgo'
  | 'glyphIris'
  | 'glyphLilac'
  | 'glyphYarrow'
  | 'glyphRedbud'
  | 'glyphManzanita'
  | 'glyphEucalyptus'
  | 'glyphFuchsia'
  // Pin ring for animals.
  | 'glyphAnimal';

export const colors: Record<ColorScheme, Record<ColorToken, string>> = {
  light: {
    primary: '#000000',
    secondary: '#737373',
    tertiary: '#A8A8A8',
    background: '#FFFFFF',
    surface: '#FFFFFF',
    secondaryBackground: '#EFEFEF',
    // Dark green for actions.
    accent: '#1E4D2B',
    onAccent: '#FFFFFF',
    separator: '#DBDBDB',
    destructive: '#ED4956',
    botanical: '#456B4A',
    botanicalBackground: '#E8F0E2',
    invasive: '#B3261E',
    invasiveBackground: '#FCE8E6',
    care: '#8A5300',
    careBackground: '#FDF1DC',
    overlayText: '#FFFFFF',
    scrim: 'rgba(0, 0, 0, 0.45)',
    cardScrim: 'rgba(0, 20, 40, 0.72)',
    clear: 'transparent',
    mapGround: '#E6E9D8',
    mapLawn: '#C8D6AA',
    mapWoods: '#A3B88C',
    mapRoad: '#FBF7EC',
    mapWalkway: '#F4EEDD',
    mapRoof: '#DCCFB4',
    mapWall: '#B9A98B',
    mapWater: '#9CC5C6',
    userLocation: '#3D8EF0',
    mystery: '#9B87F5',
    sparkle: '#F2B705',
    glyphOak: '#6E8F3A',
    glyphRedwood: '#B5523B',
    glyphPalm: '#2E8C7A',
    glyphSage: '#3FB36B',
    glyphPoppy: '#F0A12B',
    glyphOval: '#B5793F',
    glyphMaple: '#C0612F',
    glyphBerry: '#C8323A',
    glyphGinkgo: '#C9A227',
    glyphIris: '#6A4CB0',
    glyphLilac: '#3E6FB8',
    glyphYarrow: '#A89E78',
    glyphRedbud: '#C2407A',
    glyphManzanita: '#9A3A26',
    glyphEucalyptus: '#5F8288',
    glyphFuchsia: '#D9483A',
    glyphAnimal: '#7A5A3A',
  },
  dark: {
    primary: '#FFFFFF',
    secondary: '#A8A8A8',
    tertiary: '#737373',
    background: '#000000',
    surface: '#121212',
    secondaryBackground: '#262626',
    accent: '#5FA873',
    onAccent: '#FFFFFF',
    separator: '#262626',
    destructive: '#ED4956',
    botanical: '#8DBF92',
    botanicalBackground: '#1B2A1E',
    invasive: '#FF8A80',
    invasiveBackground: '#3A1816',
    care: '#F2B866',
    careBackground: '#33240F',
    overlayText: '#FFFFFF',
    scrim: 'rgba(0, 0, 0, 0.45)',
    cardScrim: 'rgba(0, 0, 0, 0.78)',
    clear: 'transparent',
    mapGround: '#1E221C',
    mapLawn: '#2B3824',
    mapWoods: '#26331F',
    mapRoad: '#3A3B36',
    mapWalkway: '#33342F',
    mapRoof: '#56504A',
    mapWall: '#3B3733',
    mapWater: '#2F5E61',
    userLocation: '#4C9BFF',
    mystery: '#AE9DFF',
    sparkle: '#FFCB2E',
    glyphOak: '#8CB04E',
    glyphRedwood: '#D06A52',
    glyphPalm: '#45AE99',
    glyphSage: '#5ACF86',
    glyphPoppy: '#FFB547',
    glyphOval: '#D0935A',
    glyphMaple: '#DE7E4A',
    glyphBerry: '#E8574A',
    glyphGinkgo: '#E2C24A',
    glyphIris: '#9278DA',
    glyphLilac: '#6E9BE0',
    glyphYarrow: '#CFC49A',
    glyphRedbud: '#E36A9F',
    glyphManzanita: '#C2563C',
    glyphEucalyptus: '#86AAB0',
    glyphFuchsia: '#F06A4A',
    glyphAnimal: '#B08A64',
  },
};

export type FontWeightToken = 'thin' | 'extraLight' | 'light' | 'regular' | 'semibold' | 'bold';

export const fontWeights: Record<FontWeightToken, number> = {
  thin: 100,
  extraLight: 200,
  light: 300,
  regular: 400,
  semibold: 600,
  bold: 700,
};

export type TextStyleToken =
  | 'largeTitle'
  | 'title'
  | 'title2'
  | 'title3'
  | 'headline'
  | 'body'
  | 'callout'
  | 'subheadline'
  | 'footnote'
  | 'caption'
  | 'caption2';

export interface TextStyle {
  size: number;
  lineHeight: number | 'normal';
  weight: FontWeightToken;
}

export const fontFamily = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', 'Helvetica Neue', Arial, sans-serif";

export const textStyles: Record<TextStyleToken, TextStyle> = {
  // Instagram-like scale on the system font: semibold names, regular body copy.
  largeTitle: { size: 28, lineHeight: 34, weight: 'bold' },
  title: { size: 24, lineHeight: 30, weight: 'bold' },
  title2: { size: 20, lineHeight: 'normal', weight: 'bold' },
  title3: { size: 17, lineHeight: 'normal', weight: 'semibold' },
  headline: { size: 15, lineHeight: 'normal', weight: 'semibold' },
  callout: { size: 15, lineHeight: 20, weight: 'regular' },
  body: { size: 14, lineHeight: 18, weight: 'regular' },
  subheadline: { size: 13, lineHeight: 18, weight: 'regular' },
  footnote: { size: 12, lineHeight: 16, weight: 'regular' },
  caption: { size: 12, lineHeight: 'normal', weight: 'regular' },
  caption2: { size: 11, lineHeight: 'normal', weight: 'regular' },
};

/** Letter spacing in em — maps to SwiftUI `.tracking(fontSize * value)`. */
export type TrackingToken = 'none' | 'button' | 'label' | 'title' | 'brand';

export const tracking: Record<TrackingToken, number> = {
  none: 0,
  button: 0,
  label: 0,
  title: 0,
  brand: 0,
};

export type SpacingToken =
  | 'none'
  | 'xxxs'
  | 'xxs'
  | 'xs'
  | 's'
  | 'm'
  | 'l'
  | 'xl'
  | 'xxl'
  | 'xxxl'
  | 'huge'
  | 'jumbo';

export const spacing: Record<SpacingToken, number> = {
  none: 0,
  xxxs: 2,
  xxs: 4,
  xs: 6,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  jumbo: 48,
};

export type RadiusToken = 'none' | 'xs' | 'button' | 's' | 'm' | 'l' | 'xl' | 'xxl' | 'xxxl' | 'device' | 'full';

export const radii: Record<RadiusToken, number> = {
  none: 0,
  xs: 3,
  button: 8,
  s: 12,
  m: 16,
  l: 20,
  xl: 24,
  xxl: 28,
  xxxl: 32,
  device: 44,
  full: 999,
};

export type StrokeWidthToken = 'hairline' | 'regular' | 'emphasis' | 'heavy';

export const strokeWidths: Record<StrokeWidthToken, number> = {
  hairline: 1,
  regular: 1.5,
  emphasis: 2,
  heavy: 3,
};

/** Soft shadows, used sparingly (floating cards over the map). SwiftUI `.shadow(color: .black.opacity(0.12), radius: n * 4, y: n)`. */
export type ElevationToken = 'none' | 'low' | 'raised';

export const elevations: Record<ElevationToken, number> = {
  none: 0,
  low: 2,
  raised: 3,
};

/** Fixed component dimensions. Swift: `enum Metrics { static let … }`. */
export const metrics = {
  deviceWidth: 393,
  deviceHeight: 852,
  safeAreaTop: 54,
  safeAreaBottom: 34,
  homeIndicatorWidth: 134,
  homeIndicatorHeight: 5,
  homeIndicatorBottom: 13,
  statusBarInset: 33,

  iconSmall: 16,
  iconMedium: 18,
  icon: 20,
  iconLarge: 22,
  iconXLarge: 24,

  avatarSmall: 34,
  avatarLarge: 64,
  avatarProfile: 86,
  highlightSize: 64,
  profileStatWidth: 72,
  controlButton: 52,
  shutterRing: 76,
  shutter: 62,

  /** Square at iPhone width (393pt). Swift: `.aspectRatio(1, contentMode: .fill)`. */
  postPhotoHeight: 393,
  codexTileHeight: 64,
  /** Collection card shown when a codex entry is tapped (trading card proportions, 5:7). */
  tabIndicatorHeight: 2,
  /** Round stitch-art emblem on a collection card's photo. */
  cardEmblemSize: 60,
  /** Tallest the expanded info sheet's content gets before it scrolls. */
  infoSheetContentMaxHeight: 440,
  collectibleCardWidth: 300,
  collectibleCardHeight: 420,
  collectibleCardPhotoHeight: 170,
  progressBarHeight: 6,
  specimenPlateHeight: 350,
  viewfinderHeight: 520,
  capturedPhotoHeight: 420,
  focusRing: 201,
  detectionBoxWidth: 232,
  detectionBoxHeight: 280,
  detectionChipOffset: 18,
  scanLine: 2,
  scanTrail: 36,

  resultHalo: 250,
  resultRing: 184,
  resultIcon: 160,
  resultGlyphWidth: 90,
  resultGlyphHeight: 120,

  tabBarClearance: 96,
  navBackdropHeight: 100,
  detailLabelWidth: 102,
  swipeBackEdge: 32,

  mapPin: 64,
  mapPinArt: 52,
  mapPinTailWidth: 20,
  mapPinTailHeight: 12,
  mysteryPin: 38,
  sparkle: 14,
  userDot: 16,
  userHalo: 48,
  zoomControlWidth: 36,
  zoomControlHeight: 72,
  zoomGlyph: 16,
  zoomGlyphStroke: 1.5,
  mapCardArt: 88,
  mapCardPhoto: 64,
  detailHeroHeight: 300,
  /** Height of the floating screen header, below the safe area. */
  topBarHeight: 52,
  /** Fade under the floating header where content scrolls out. */
  topBarFade: 28,
} as const;

export type MetricToken = keyof typeof metrics;

/**
 * Holographic foil on collection cards: rainbow stops laid over the card with an overlay blend.
 * Swift: `LinearGradient(colors: holoFoil.map(Color.init(hex:)), …).blendMode(.overlay)`.
 */
export const holoFoil = ['#FF5F6D', '#FFC371', '#F9F871', '#7CFFCB', '#5EC8FF', '#B388FF', '#FF5F6D'];
export const holoFoilOpacity = 0.5;
/** Max tilt of the card under the finger, degrees. Swift: `.rotation3DEffect(.degrees(x), axis: …)`. */
export const cardMaxTilt = 14;
