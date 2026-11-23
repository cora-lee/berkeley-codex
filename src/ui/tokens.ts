// Single source of truth for design tokens. Later used to generate Swift equivalents
// (Color assets, Font extensions, a `Spacing` / `Radius` / `Metrics` enum).

export type ColorScheme = 'light' | 'dark';

export type ColorToken =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'background'
  | 'secondaryBackground'
  | 'accent'
  | 'onAccent'
  | 'separator'
  | 'destructive'
  | 'overlayText'
  | 'clear';

export const colors: Record<ColorScheme, Record<ColorToken, string>> = {
  light: {
    primary: '#000000',
    secondary: 'rgba(0, 0, 0, 0.6)',
    tertiary: 'rgba(0, 0, 0, 0.35)',
    background: '#FFFFFF',
    secondaryBackground: '#F4F4F2',
    accent: '#000000',
    onAccent: '#FFFFFF',
    separator: 'rgba(0, 0, 0, 0.15)',
    destructive: '#C62828',
    overlayText: '#FFFFFF',
    clear: 'transparent',
  },
  dark: {
    primary: '#FFFFFF',
    secondary: 'rgba(255, 255, 255, 0.6)',
    tertiary: 'rgba(255, 255, 255, 0.35)',
    background: '#000000',
    secondaryBackground: '#151515',
    accent: '#FFFFFF',
    onAccent: '#000000',
    separator: 'rgba(255, 255, 255, 0.2)',
    destructive: '#FF6B5E',
    overlayText: '#FFFFFF',
    clear: 'transparent',
  },
};

export type FontWeightToken = 'thin' | 'extraLight' | 'light' | 'regular';

export const fontWeights: Record<FontWeightToken, number> = {
  thin: 100,
  extraLight: 200,
  light: 300,
  regular: 400,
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
  largeTitle: { size: 34, lineHeight: 40, weight: 'thin' },
  title: { size: 28, lineHeight: 'normal', weight: 'thin' },
  title2: { size: 20, lineHeight: 'normal', weight: 'thin' },
  title3: { size: 18, lineHeight: 'normal', weight: 'thin' },
  headline: { size: 18, lineHeight: 'normal', weight: 'light' },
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

export type StrokeWidthToken = 'hairline' | 'regular';

export const strokeWidths: Record<StrokeWidthToken, number> = {
  hairline: 1,
  regular: 1.5,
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
} as const;

export type MetricToken = keyof typeof metrics;
