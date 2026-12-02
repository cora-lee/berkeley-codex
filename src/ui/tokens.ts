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
  | 'glyphOval';

export const colors: Record<ColorScheme, Record<ColorToken, string>> = {
  light: {
    primary: '#000000',
    secondary: 'rgba(0, 0, 0, 0.6)',
    tertiary: 'rgba(0, 0, 0, 0.35)',
    background: '#F2F4F7',
    surface: '#FFFFFF',
    secondaryBackground: '#E6EAF0',
    // Figma: Accent/Berkeley Blue
    accent: '#003262',
    onAccent: '#FFFFFF',
    separator: 'rgba(0, 0, 0, 0.15)',
    destructive: '#C62828',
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
  },
  dark: {
    primary: '#FFFFFF',
    secondary: 'rgba(255, 255, 255, 0.6)',
    tertiary: 'rgba(255, 255, 255, 0.35)',
    background: '#0A0F18',
    surface: '#141B27',
    secondaryBackground: '#1C2433',
    accent: '#8DB8E8',
    onAccent: '#001B33',
    separator: 'rgba(255, 255, 255, 0.2)',
    destructive: '#FF6B5E',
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

export const fontFamily = "'JetBrains Mono', ui-monospace, monospace";

export const textStyles: Record<TextStyleToken, TextStyle> = {
  // Titles are bold, body copy stays light, as in SF's text styles.
  largeTitle: { size: 34, lineHeight: 40, weight: 'bold' },
  title: { size: 28, lineHeight: 'normal', weight: 'bold' },
  title2: { size: 20, lineHeight: 'normal', weight: 'bold' },
  title3: { size: 18, lineHeight: 'normal', weight: 'bold' },
  headline: { size: 18, lineHeight: 'normal', weight: 'semibold' },
  callout: { size: 16, lineHeight: 'normal', weight: 'thin' },
  body: { size: 13, lineHeight: 20, weight: 'extraLight' },
  subheadline: { size: 12, lineHeight: 'normal', weight: 'extraLight' },
  footnote: { size: 11, lineHeight: 16, weight: 'extraLight' },
  caption: { size: 10, lineHeight: 'normal', weight: 'extraLight' },
  caption2: { size: 9, lineHeight: 'normal', weight: 'extraLight' },
};

/** Letter spacing in em — maps to SwiftUI `.tracking(fontSize * value)`. */
export type TrackingToken = 'none' | 'button' | 'label' | 'title' | 'brand';

export const tracking: Record<TrackingToken, number> = {
  none: 0,
  button: 0.06,
  label: 0.1,
  title: 0.12,
  brand: 0.2,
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

export type RadiusToken = 'none' | 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl' | 'xxxl' | 'device' | 'full';

export const radii: Record<RadiusToken, number> = {
  none: 0,
  xs: 3,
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

/** Hard, zero-blur offset shadows — SwiftUI `.shadow(color: .primary, radius: 0, y: n)`. */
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
  controlButton: 52,
  shutterRing: 76,
  shutter: 62,

  postPhotoHeight: 260,
  codexTileHeight: 64,
  /** Collection card shown when a codex entry is tapped (trading card proportions, 5:7). */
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

  tabBarClearance: 120,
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
