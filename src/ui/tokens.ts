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
  /** The thumb of an on / off switch: white in both schemes, like iOS. */
  | 'switchKnob'
  /** Native / healthy plant status. Figma: Accent/Botanical Green. */
  | 'botanical'
  | 'botanicalBackground'
  /** Invasive species warnings. */
  | 'invasive'
  | 'invasiveBackground'
  /** Plant care reports (dry, wilting or damaged plants). */
  | 'care'
  | 'careBackground'
  /** Weather alerts: a warning (stay in), a watch (take care), and the all clear after one ends. */
  | 'alertSevere'
  | 'alertSevereBackground'
  | 'alertCaution'
  | 'alertCautionBackground'
  | 'overlayText'
  /** Dark text on a white control that sits on a photo. Same in both schemes, like `overlayText`. */
  | 'overlayInk'
  /** Dark wash behind text that sits on a photo. */
  | 'scrim'
  /** Behind a full screen collection card. */
  | 'cardScrim'
  | 'clear'
  /** Ink on paper (Figma: "Hand-drawn Wellness — Ink Blue on Paper"). Ink is text, lines, drawings and primary fills. */
  | 'ink'
  /** Pressed fills and long-form text. */
  | 'inkDeep'
  /** Meta and muted text. */
  | 'inkFaded'
  /** The page: warm white, never pure white. */
  | 'paper'
  /** Selected and highlighted fills (Figma: usu). */
  | 'mist'
  // Campus map (3D scene and its annotations).
  | 'mapGround'
  | 'mapLawn'
  | 'mapWoods'
  | 'mapRoad'
  | 'mapWalkway'
  | 'mapRoof'
  | 'mapWall'
  | 'mapWater'
  /** Parts of campus to avoid under a weather alert, drawn translucent over the map. */
  | 'mapHazardSevere'
  | 'mapHazardCaution'
  /** Ink lines on the stylized maps: building edges, backstitch, lawn borders. */
  | 'mapOutline'
  /** Dot / thread colours on the flat dot-matrix and cross-stitch maps (EXPLORATION). */
  | 'mapLawnInk'
  | 'mapBuildingInk'
  | 'mapStitch'
  /** Building names on the map. Always drawn over `mapLabelHalo`, so they read on every map style. */
  | 'mapLabel'
  | 'mapLabelHalo'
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
  | 'glyphAmanita'
  | 'glyphDeathcap'
  | 'glyphShaggymane'
  | 'glyphTurkeytail'
  | 'glyphSulphurshelf'
  | 'glyphMoss'
  | 'glyphTreemoss'
  | 'glyphLacelichen'
  | 'glyphSunburst'
  | 'glyphGreenshield'
  | 'glyphSwordfern'
  | 'glyphMaidenhair'
  | 'glyphSlimemold'
  // Pin ring for animals.
  | 'glyphAnimal'
  // Seasonal phases (EXPLORATION): out-now rings and the month strip on profiles.
  | 'seasonBloom'
  | 'seasonFruit'
  | 'seasonLeaf'
  | 'seasonCones'
  | 'seasonWildlife'
  | 'seasonYoung'
  | 'seasonCalling'
  // Sky washes (EXPLORATION): a card background that carries today's weather.
  | 'skyWet'
  | 'skyClear'
  | 'skyCloudy'
  | 'skyFog'
  // Presenter panel (PROTOTYPE ONLY): the Bay Area's four seasons, and the hours of the day.
  | 'campusRainySeason'
  | 'campusWildflowerSeason'
  | 'campusDrySeason'
  | 'campusFirstRains'
  // Event categories on the events calendar: the dot under a date and the bar beside an event.
  | 'eventRestoration'
  | 'eventCleanup'
  | 'eventWalk'
  | 'eventWorkshop'
  | 'eventTalk'
  | 'eventSurvey'
  /** Quest badges: the twill rim of each embroidered patch, one per quest theme. */
  | 'badgeCreek'
  | 'badgeOak'
  | 'badgeRain'
  | 'badgePollinator'
  | 'badgeDusk'
  /** The cream fabric in the middle of a patch, under the stitch art. */
  | 'badgeField'
  /** Running-stitch thread sewn around a patch's rim. */
  | 'badgeThread'
  /** A badge not earned yet: undyed rim and thread. */
  | 'badgeLockedRim'
  | 'badgeLockedThread'
  /** Quest page scene, one set per quest theme: the sky, the dithered haze low in it, the far hills and the near ground (water on the creek). */
  | 'sceneSkyCreek'
  | 'sceneHazeCreek'
  | 'sceneHillCreek'
  | 'sceneGroundCreek'
  | 'sceneSkyRain'
  | 'sceneHazeRain'
  | 'sceneHillRain'
  | 'sceneGroundRain'
  | 'sceneSkyOak'
  | 'sceneHazeOak'
  | 'sceneHillOak'
  | 'sceneGroundOak'
  | 'sceneSkyPollinator'
  | 'sceneHazePollinator'
  | 'sceneHillPollinator'
  | 'sceneGroundPollinator'
  | 'sceneSkyDusk'
  | 'sceneHazeDusk'
  | 'sceneHillDusk'
  | 'sceneGroundDusk'
  /** Quest page scene: the things in it. */
  | 'sceneSun'
  | 'sceneMoon'
  | 'sceneCloud'
  | 'sceneStormCloud'
  | 'sceneDrop'
  | 'sceneSparkle'
  | 'sceneFirefly'
  | 'sceneLeafRust'
  | 'sceneLeafGold'
  | 'sceneBloomPink'
  | 'sceneBloomGold'
  | 'sceneStem'
  | 'sceneReed'
  | 'sceneTree'
  /** The feed's today scene: sky and haze by time of day (grey when it's overcast), hills and ground by campus season, fog banks. */
  | 'todaySkyDawn'
  | 'todaySkyDay'
  | 'todaySkyOvercast'
  | 'todaySkyDusk'
  | 'todaySkyNight'
  | 'todayHazeDawn'
  | 'todayHazeDay'
  | 'todayHazeOvercast'
  | 'todayHazeDusk'
  | 'todayHazeNight'
  | 'todayHillFirstRains'
  | 'todayHillRainy'
  | 'todayHillWildflower'
  | 'todayHillDry'
  | 'todayGroundFirstRains'
  | 'todayGroundRainy'
  | 'todayGroundWildflower'
  | 'todayGroundDry'
  | 'todayFog'
  | 'timeNight'
  | 'timeTwilight'
  | 'timeDay';

export const colors: Record<ColorScheme, Record<ColorToken, string>> = {
  // Figma "Hand-drawn Wellness — Ink Blue on Paper": if it isn't ink, it's paper.
  // ai (ink) #2340DB · kon (deep) #1A2FA8 · hanada (faded) #6E79B2 · usu (mist) #DCE0F5
  // kasumi (haze) #EEEFF6 · shiro (paper) #F8F7F2 · hai (rule) #B8BDD4 · shu (new) #E2452F
  light: {
    primary: '#2340DB',
    secondary: '#6E79B2',
    tertiary: '#B8BDD4',
    background: '#F8F7F2',
    surface: '#F8F7F2',
    secondaryBackground: '#EEEFF6',
    // Ink is the only action colour.
    accent: '#2340DB',
    onAccent: '#F8F7F2',
    separator: '#B8BDD4',
    destructive: '#E2452F',
    switchKnob: '#F8F7F2',
    botanical: '#456B4A',
    botanicalBackground: '#E8F0E2',
    invasive: '#B3261E',
    invasiveBackground: '#FCE8E6',
    care: '#8A5300',
    careBackground: '#FDF1DC',
    alertSevere: '#B3261E',
    alertSevereBackground: '#FCE8E6',
    alertCaution: '#8A5300',
    alertCautionBackground: '#FDF1DC',
    overlayText: '#FFFFFF',
    overlayInk: '#2340DB',
    scrim: 'rgba(0, 0, 0, 0.45)',
    cardScrim: 'rgba(0, 20, 40, 0.72)',
    clear: 'transparent',
    ink: '#2340DB',
    inkDeep: '#1A2FA8',
    inkFaded: '#6E79B2',
    paper: '#F8F7F2',
    mist: '#DCE0F5',
    mapGround: '#E6E9D8',
    mapLawn: '#C8D6AA',
    mapWoods: '#A3B88C',
    mapRoad: '#FBF7EC',
    mapWalkway: '#F4EEDD',
    mapRoof: '#DCCFB4',
    mapWall: '#B9A98B',
    mapWater: '#9CC5C6',
    mapHazardSevere: '#D93A2B',
    mapHazardCaution: '#E09A1F',
    mapOutline: '#5E6B4E',
    mapLawnInk: '#9DB57E',
    mapBuildingInk: '#B9A98B',
    mapStitch: '#5E6B4E',
    mapLabel: '#1F241B',
    mapLabelHalo: '#FFFFFF',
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
    glyphAmanita: '#D8322E',
    glyphDeathcap: '#9AA05A',
    glyphShaggymane: '#A8865A',
    glyphTurkeytail: '#6E7E93',
    glyphSulphurshelf: '#E8822A',
    glyphMoss: '#5E8A54',
    glyphTreemoss: '#6FA04A',
    glyphLacelichen: '#8FA06E',
    glyphSunburst: '#E2782A',
    glyphGreenshield: '#A0B060',
    glyphSwordfern: '#3E6A3A',
    glyphMaidenhair: '#5E8A3A',
    glyphSlimemold: '#D9B21E',
    glyphAnimal: '#7A5A3A',
    seasonBloom: '#C2407A',
    seasonFruit: '#C8323A',
    seasonLeaf: '#C0612F',
    seasonCones: '#8A6A3F',
    seasonWildlife: '#456B4A',
    seasonYoung: '#B8901A',
    seasonCalling: '#6A4CB0',
    skyWet: '#E4ECEF',
    skyClear: '#FAF1DA',
    skyCloudy: '#ECEDEF',
    skyFog: '#EEEEE8',
    // Blue-grey rain, green hills, golden hills, rust leaves.
    campusRainySeason: '#5F8288',
    campusWildflowerSeason: '#6E8F3A',
    campusDrySeason: '#C9A227',
    campusFirstRains: '#B5603B',
    eventRestoration: '#456B4A',
    eventCleanup: '#2E8C7A',
    eventWalk: '#C0612F',
    eventWorkshop: '#B8901A',
    eventTalk: '#6A4CB0',
    eventSurvey: '#3E6FB8',
    badgeCreek: '#2C7C88',
    badgeOak: '#5A772C',
    badgeRain: '#4C6C84',
    badgePollinator: '#C4870F',
    badgeDusk: '#57489A',
    badgeField: '#FBF5E6',
    badgeThread: '#FFF6DF',
    badgeLockedRim: '#E4E1D9',
    badgeLockedThread: '#B9B4A8',
    sceneSkyCreek: '#CDEBE8',
    sceneHazeCreek: '#EAF6F1',
    sceneHillCreek: '#8DB77A',
    sceneGroundCreek: '#4F9BA6',
    sceneSkyRain: '#A3B5C1',
    sceneHazeRain: '#C6D2D8',
    sceneHillRain: '#6A8A62',
    sceneGroundRain: '#4A6B4C',
    sceneSkyOak: '#F6E3B4',
    sceneHazeOak: '#FBF0D2',
    sceneHillOak: '#BFA65C',
    sceneGroundOak: '#7E9447',
    sceneSkyPollinator: '#CFE4F2',
    sceneHazePollinator: '#F4F0DA',
    sceneHillPollinator: '#A2C77E',
    sceneGroundPollinator: '#6FA35A',
    sceneSkyDusk: '#2D2A5E',
    sceneHazeDusk: '#5B4A8C',
    sceneHillDusk: '#1E1B3D',
    sceneGroundDusk: '#15132B',
    sceneSun: '#FFCB4F',
    sceneMoon: '#FFF3C4',
    sceneCloud: '#FFFFFF',
    sceneStormCloud: '#6F808D',
    sceneDrop: '#EEF6FB',
    sceneSparkle: '#FFFFFF',
    sceneFirefly: '#F7E36A',
    sceneLeafRust: '#C4622D',
    sceneLeafGold: '#D9A21E',
    sceneBloomPink: '#EE7FA0',
    sceneBloomGold: '#F5C542',
    sceneStem: '#4E7E3E',
    sceneReed: '#3E6B3A',
    sceneTree: '#56722D',
    todaySkyDawn: '#F6CDB0',
    todaySkyDay: '#BFE0F2',
    todaySkyOvercast: '#B9C4CB',
    todaySkyDusk: '#E7A889',
    todaySkyNight: '#232A4E',
    todayHazeDawn: '#FCE6D2',
    todayHazeDay: '#E5F3FA',
    todayHazeOvercast: '#D6DDE1',
    todayHazeDusk: '#F3C6A4',
    todayHazeNight: '#39406E',
    todayHillFirstRains: '#B4A562',
    todayHillRainy: '#7FA867',
    todayHillWildflower: '#97BF62',
    todayHillDry: '#D2B060',
    todayGroundFirstRains: '#8E8A4A',
    todayGroundRainy: '#5E8C4E',
    todayGroundWildflower: '#6FA24C',
    todayGroundDry: '#B08E45',
    todayFog: '#F2F4F4',
    timeNight: '#2F3A4F',
    timeTwilight: '#E3A07A',
    timeDay: '#F2D58A',
  },
  // Not in the Figma guide (light only): pale ink on blue-black paper, keeping the two-colour look.
  dark: {
    primary: '#C9D0F5',
    secondary: '#8A93C4',
    tertiary: '#4A5285',
    background: '#10142B',
    surface: '#10142B',
    secondaryBackground: '#1A1F3D',
    accent: '#C9D0F5',
    onAccent: '#10142B',
    separator: '#343B6B',
    destructive: '#F0705E',
    switchKnob: '#10142B',
    botanical: '#8DBF92',
    botanicalBackground: '#1B2A1E',
    invasive: '#FF8A80',
    invasiveBackground: '#3A1816',
    care: '#F2B866',
    careBackground: '#33240F',
    alertSevere: '#FF8A80',
    alertSevereBackground: '#3A1816',
    alertCaution: '#F2B866',
    alertCautionBackground: '#33240F',
    overlayText: '#FFFFFF',
    overlayInk: '#1F241B',
    scrim: 'rgba(0, 0, 0, 0.45)',
    cardScrim: 'rgba(0, 0, 0, 0.78)',
    clear: 'transparent',
    // Not in the Figma guide (light only): pale ink on a blue-black page keeps the two-colour look.
    ink: '#C9D0F5',
    inkDeep: '#E4E7F8',
    inkFaded: '#8A93C4',
    paper: '#10142B',
    mist: '#232A52',
    mapGround: '#1E221C',
    mapLawn: '#2B3824',
    mapWoods: '#26331F',
    mapRoad: '#3A3B36',
    mapWalkway: '#33342F',
    mapRoof: '#56504A',
    mapWall: '#3B3733',
    mapWater: '#2F5E61',
    mapHazardSevere: '#FF6A55',
    mapHazardCaution: '#F2B23A',
    mapOutline: '#0C0F0B',
    mapLawnInk: '#557447',
    mapBuildingInk: '#8C8070',
    mapStitch: '#A3AE92',
    mapLabel: '#F1F3EC',
    mapLabelHalo: '#000000',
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
    glyphAmanita: '#EE5A4E',
    glyphDeathcap: '#BCC27A',
    glyphShaggymane: '#C9A67A',
    glyphTurkeytail: '#93A3B8',
    glyphSulphurshelf: '#F7A04A',
    glyphMoss: '#7FAE72',
    glyphTreemoss: '#8FC06A',
    glyphLacelichen: '#B3C496',
    glyphSunburst: '#F7984A',
    glyphGreenshield: '#C2D282',
    glyphSwordfern: '#62905A',
    glyphMaidenhair: '#82B05A',
    glyphSlimemold: '#F2D23A',
    glyphAnimal: '#B08A64',
    seasonBloom: '#E36A9F',
    seasonFruit: '#E8574A',
    seasonLeaf: '#DE7E4A',
    seasonCones: '#C29A64',
    seasonWildlife: '#8DBF92',
    seasonYoung: '#E2C24A',
    seasonCalling: '#9278DA',
    skyWet: '#16212A',
    skyClear: '#2A2415',
    skyCloudy: '#1D1F23',
    skyFog: '#21211E',
    campusRainySeason: '#86AAB0',
    campusWildflowerSeason: '#8CB04E',
    campusDrySeason: '#E2C24A',
    campusFirstRains: '#D07A52',
    eventRestoration: '#8DBF92',
    eventCleanup: '#45AE99',
    eventWalk: '#DE7E4A',
    eventWorkshop: '#E2C24A',
    eventTalk: '#9278DA',
    eventSurvey: '#6E9BE0',
    badgeCreek: '#3F9AA7',
    badgeOak: '#7A9A46',
    badgeRain: '#6E8DA6',
    badgePollinator: '#D99E2B',
    badgeDusk: '#7E6CCB',
    badgeField: '#F3EBD6',
    badgeThread: '#FFF3D6',
    badgeLockedRim: '#2E2D2A',
    badgeLockedThread: '#5C5A54',
    sceneSkyCreek: '#12302F',
    sceneHazeCreek: '#1C4441',
    sceneHillCreek: '#2F5A3A',
    sceneGroundCreek: '#1F5C66',
    sceneSkyRain: '#1E2A33',
    sceneHazeRain: '#2D3C46',
    sceneHillRain: '#24392B',
    sceneGroundRain: '#1A2E20',
    sceneSkyOak: '#3A2E1A',
    sceneHazeOak: '#504023',
    sceneHillOak: '#4E4A25',
    sceneGroundOak: '#36441F',
    sceneSkyPollinator: '#1C2C3C',
    sceneHazePollinator: '#2F3C3A',
    sceneHillPollinator: '#2E4A2A',
    sceneGroundPollinator: '#243E22',
    sceneSkyDusk: '#14122E',
    sceneHazeDusk: '#2A2350',
    sceneHillDusk: '#0D0B20',
    sceneGroundDusk: '#080714',
    sceneSun: '#E8B84A',
    sceneMoon: '#FFF0B8',
    sceneCloud: '#56626D',
    sceneStormCloud: '#3A4650',
    sceneDrop: '#9DB8CC',
    sceneSparkle: '#E8EEF2',
    sceneFirefly: '#F2DC5A',
    sceneLeafRust: '#D27A45',
    sceneLeafGold: '#E0B13E',
    sceneBloomPink: '#E07A98',
    sceneBloomGold: '#E6B83A',
    sceneStem: '#3F6A32',
    sceneReed: '#5C8A50',
    sceneTree: '#3D5A24',
    todaySkyDawn: '#4A3340',
    todaySkyDay: '#1B3346',
    todaySkyOvercast: '#2A333A',
    todaySkyDusk: '#4A2E3A',
    todaySkyNight: '#10142A',
    todayHazeDawn: '#5C4049',
    todayHazeDay: '#244257',
    todayHazeOvercast: '#36414A',
    todayHazeDusk: '#5E3B45',
    todayHazeNight: '#1B2142',
    todayHillFirstRains: '#5A5230',
    todayHillRainy: '#355437',
    todayHillWildflower: '#3F5E2A',
    todayHillDry: '#6A5729',
    todayGroundFirstRains: '#3F3B22',
    todayGroundRainy: '#26402A',
    todayGroundWildflower: '#2D4A1F',
    todayGroundDry: '#4E3F1E',
    todayFog: '#5B6670',
    timeNight: '#3A4866',
    timeTwilight: '#B8704E',
    timeDay: '#C9A227',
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
  /** The typeface the style is set in. */
  design: FontDesignToken;
  /** Letter spacing in em that comes with the style, used unless a `tracking` token is given. */
  tracking?: number;
}

/**
 * Typeface family. Swift: bundled custom fonts used as `.custom(name, size:, relativeTo: style)`, so each
 * style still scales with Dynamic Type. Figma "Ink Blue on Paper": the hand speaks (Gaegu), the mono measures
 * (JetBrains Mono). `system` stays available for anything that has to read as iOS itself.
 */
export type FontDesignToken = 'system' | 'hand' | 'mono';

export const fontFamilies: Record<FontDesignToken, string> = {
  system: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', 'Helvetica Neue', Arial, sans-serif",
  hand: "'Gaegu', 'Comic Sans MS', cursive",
  mono: "'JetBrains Mono', ui-monospace, monospace",
};

/** Mono is always set 6% tight (Figma: "reduced · −6% (use this)"). */
const MONO_TRACKING = -0.06;

/**
 * Figma "Ink Blue on Paper" scale, sized from its app screens. Hand: titles, names, section heads and buttons.
 * Mono: body copy, labels, counts and captions.
 */
export const textStyles: Record<TextStyleToken, TextStyle> = {
  /** Big counts and hero titles (stats "12 · 186 · 1.2k", codex "34 / 210"). */
  largeTitle: { size: 32, lineHeight: 38, weight: 'regular', design: 'hand' },
  /** Screen titles and species names ("feed", "Coast Live Oak"). */
  title: { size: 27, lineHeight: 32, weight: 'regular', design: 'hand' },
  title2: { size: 22, lineHeight: 28, weight: 'regular', design: 'hand' },
  /** Section heads ("about", "where it grows"). */
  title3: { size: 19, lineHeight: 24, weight: 'regular', design: 'hand' },
  /** Handles, row titles and button labels ("@coast_live_oak", "open camera +"). */
  headline: { size: 16, lineHeight: 20, weight: 'regular', design: 'hand' },
  callout: { size: 12, lineHeight: 18, weight: 'regular', design: 'mono', tracking: MONO_TRACKING },
  /** Long-form copy ("Evergreen oak with cupped, holly-like leaves…"). */
  body: { size: 11, lineHeight: 17, weight: 'regular', design: 'mono', tracking: MONO_TRACKING },
  subheadline: { size: 11, lineHeight: 16, weight: 'regular', design: 'mono', tracking: MONO_TRACKING },
  footnote: { size: 10, lineHeight: 14, weight: 'regular', design: 'mono', tracking: MONO_TRACKING },
  /** Meta and labels ("near you", "214", "see map →"). */
  caption: { size: 10, lineHeight: 'normal', weight: 'regular', design: 'mono', tracking: MONO_TRACKING },
  caption2: { size: 9, lineHeight: 'normal', weight: 'regular', design: 'mono', tracking: MONO_TRACKING },
};

/** The weight a typeface actually draws: Gaegu is only drawn regular; the mono's heaviest cut is medium. */
export function fontWeightFor(design: FontDesignToken, weight: FontWeightToken): number {
  if (design === 'hand') return fontWeights.regular;
  if (design === 'mono') return Math.min(fontWeights[weight], 500);
  return fontWeights[weight];
}

export const fontFamily = fontFamilies.system;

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

/**
 * Gaussian blur radii. SwiftUI `.blur(radius:)`. `sensitive` hides a graphic photo while keeping its colours;
 * `backdrop` softens a photo stretched behind its own fitted copy.
 */
export type BlurToken = 'none' | 'backdrop' | 'sensitive';

export const blurRadii: Record<BlurToken, number> = {
  none: 0,
  backdrop: 20,
  sensitive: 32,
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
  /** A profile photo tapped to enlarge it, like Instagram's. */
  avatarEnlarged: 300,
  highlightSize: 64,
  /** A month on a profile's calendar tab: four across at iPhone width. */
  photoMonthTile: 72,
  profileStatWidth: 72,
  controlButton: 52,
  shutterRing: 76,
  shutter: 62,

  /** Square at iPhone width (393pt). Swift: `.aspectRatio(1, contentMode: .fill)`. */
  postPhotoHeight: 393,
  /** The sunset banner at the top of the feed: a short strip of photo behind two lines of text. */
  sunsetBannerHeight: 104,
  /** The map tab on a plant or animal profile: square at iPhone width, like the photo grid it replaces. */
  whereaboutsMapHeight: 393,
  /** Four-column codex tile: about 84pt wide at iPhone width, so 100 keeps the stitch ground's 54:64 shape. */
  codexTileHeight: 100,
  /** Stitch art in a codex tile is drawn at 1.5x so its stitches match the ground texture behind it. */
  codexTileArtScale: 1.5,
  /** Collection card shown when a codex entry is tapped (trading card proportions, 5:7). */
  tabIndicatorHeight: 2,
  /** Bars on a maintenance request's Sent → In progress → Fixed track. */
  maintenanceTrackHeight: 4,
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
  /** Photo in the review pager: a little shorter than the captured photo to leave room for approve / report. */
  reviewPhotoHeight: 380,
  pageDot: 6,
  pageDotSelected: 16,
  focusRing: 201,
  detectionBoxWidth: 232,
  detectionBoxHeight: 280,
  detectionChipOffset: 18,

  /** Tags on a post photo (EXPLORATION). */
  photoTagDot: 12,
  photoTagRing: 72,
  photoTagButton: 30,
  scanLine: 2,
  scanTrail: 36,

  resultHalo: 250,
  resultRing: 184,
  resultIcon: 160,
  resultGlyphWidth: 90,
  resultGlyphHeight: 120,

  tabBarClearance: 96,
  /** Figma plant profile: the stitch art's drawn box beside the name. */
  stitchBox: 92,
  /** Stitch art inside that box (Figma: 52×69). */
  stitchArt: 69,
  /** The rule between two counts on a stats card. */
  statRuleHeight: 40,
  /** One tab in the floating drawn tab bar (Figma: Tab / FEED, 56×34). */
  tabItemWidth: 56,
  tabItemHeight: 34,
  navBackdropHeight: 100,
  detailLabelWidth: 102,
  swipeBackEdge: 32,

  mapPin: 64,
  mapPinArt: 52,
  mapPinTailWidth: 20,
  mapPinTailHeight: 12,
  mysteryPin: 38,
  /** "!" on a plant or animal pin with an open maintenance request. */
  mapRequestBadge: 20,
  /** Numbered bubble standing in for several pins when zoomed out. */
  mapCluster: 56,
  mapClusterDot: 6,
  sparkle: 14,
  userDot: 16,
  userHalo: 48,
  zoomControlWidth: 36,
  zoomControlHeight: 72,
  zoomGlyph: 16,
  zoomGlyphStroke: 1.5,
  /** Screen points per art pixel on the low-resolution map styles (EXPLORATION). */
  mapPixel3DScale: 3,
  mapInkDitherScale: 2,
  mapIllustratedScale: 2,
  /** Building names wrap onto a second line past this width. */
  mapLabelMaxWidth: 108,
  /** Outline drawn around text that sits directly on the map, so it reads on any colour underneath. */
  textHalo: 2,
  /** Room the floating nearest-find card takes at the bottom of the map; building names stay out of it. */
  mapCardClearance: 200,
  /** Room the report-a-problem card takes at the bottom of the map. */
  mapReportClearance: 424,
  /** Room the "Is it still there?" card for a maintenance request takes at the bottom of the map. */
  mapIssueClearance: 248,
  /** Square photo thumbnails on the report card, and the remove badge on each. */
  reportPhotoThumb: 64,
  reportPhotoRemove: 20,
  /** Room the docked "Request maintenance" button takes at the bottom of the map. */
  mapReportButtonClearance: 96,
  mapCardArt: 88,
  mapCardPhoto: 64,
  detailHeroHeight: 300,
  /** Height of the floating screen header, below the safe area. */
  topBarHeight: 52,
  /** Fade under the floating header where content scrolls out. */
  topBarFade: 28,
  /** Out-now story circles (EXPLORATION): the ring, and the column that holds its two-line label. */
  outNowCircle: 64,
  outNowItemWidth: 76,
  /** Quest badges: in a pin's card and the stories row, on the profile shelf, on a quest page, and when one is awarded. */
  badgeSmall: 48,
  badgeStory: 64,
  badgeShelf: 76,
  badgeHero: 132,
  badgeAward: 220,
  /** Width of a badge and its caption on the profile shelf. */
  badgeShelfItemWidth: 88,
  /** A numbered quest spot on the map. */
  questSpotPin: 34,
  /** The number badge leading a spot row on a quest page. */
  questSpotNumber: 28,
  /** Your photo of a spot, trailing its row. */
  questSpotThumb: 52,
  /** The little animated pixel scene at the top of a quest page, and the points per art pixel its sprites are drawn at. */
  questSceneHeight: 240,
  scenePixel: 3,
  /** The scene's dithered haze, far hills and near ground (or creek), each a strip along its bottom edge. */
  sceneHazeHeight: 84,
  sceneHillsHeight: 66,
  sceneGroundHeight: 36,
  /** The scene again at the end of a quest page, cropped to its bottom: just the ground and what's on it. */
  questSceneStripHeight: 96,
  /** The pixel scene of today's weather at the top of the feed. */
  todaySceneHeight: 128,
  /** Out-now codex tile (EXPLORATION): the four-column codex tile's width, so the stitch art keeps its proportions. */
  outNowTileWidth: 84,
  /** Out-now list row thumbnail (EXPLORATION). */
  outNowRowThumb: 44,
  /** Photo header on the photo-led today card (EXPLORATION). */
  todayHeroHeight: 200,
  /** One month in the season strip on a profile (EXPLORATION). */
  seasonCellHeight: 28,
  /** Colour key dot next to a phase name, and the in-season marker on a codex tile. */
  seasonDot: 8,
  /** Promo photos on an event (4:3), scrolling sideways under its title. */
  eventPhotoWidth: 240,
  eventPhotoHeight: 180,
  /** Events calendar: one day in the month grid, the circle that marks the selected day, and the category dots under it. */
  calendarDayCell: 44,
  calendarDayCircle: 34,
  calendarDot: 5,
  /** Leading column on an event row: start time, or the date badge in "Coming up". */
  eventLeadingColumn: 64,
  /** Square photo on the trailing edge of an event row. */
  eventRowPhoto: 64,
  /** Category colour bar on the leading edge of an event row. */
  eventCategoryBar: 3,
  /** Round minus / plus buttons on a form stepper. */
  stepperButton: 32,
  /** An on / off switch on a settings row, at iOS `Toggle` size, and its round thumb. */
  switchWidth: 51,
  switchHeight: 31,
  switchKnob: 27,
  /** Presenter panel beside the prototype (PROTOTYPE ONLY), and the knob on its year and time sliders. */
  presenterPanelWidth: 340,
  sliderThumbWidth: 12,
  sliderThumbHeight: 36,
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

/**
 * Weather-alert areas on the map: a translucent fill with a solid edge, so streets and pins still read through it.
 * Swift: `MapPolygon(…).foregroundStyle(Color.mapHazardSevere.opacity(mapHazardFillOpacity)).stroke(…, lineWidth: mapHazardEdgeWidth)`.
 */
export const mapHazardFillOpacity = 0.3;
export const mapHazardEdgeOpacity = 0.85;
/** Meters, so the edge scales with the map like the paths do. */
export const mapHazardEdgeWidth = 2.5;
