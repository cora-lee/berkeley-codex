import type {
  ActivityPattern,
  AnimalPresence,
  CampusConditions,
  DayPhase,
  MonthNumber,
  SkyCondition,
  SeasonalPhase,
  Seasonality,
  WildlifeCue,
} from '../models/Seasonality';

// EXPLORATION: structured seasons for the campus catalog, to replace the free-text `Species.blooms`.
// Typical timing around Berkeley from common Bay Area field guides and Calflora. Approximate: a wet or warm
// year shifts everything by weeks. Native: ship as bundled JSON and, later, confirm against recent
// iNaturalist observations near campus ("seen in bloom this week").

type WindowRow = [phase: SeasonalPhase, months: MonthNumber[], detail: string];

const ALL_YEAR: MonthNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function plant(number: number, windows: WindowRow[], cues: WildlifeCue[] = []): Seasonality {
  const id = `species-${number}`;
  return {
    id,
    kingdom: 'plants',
    presence: 'resident',
    activity: 'allDay',
    cues,
    windows: windows.map(([phase, months, detail]) => ({ id: `${id}-${phase}`, phase, months, detail })),
  };
}

function animal(
  number: number,
  presence: AnimalPresence,
  activity: ActivityPattern,
  windows: WindowRow[],
  cues: WildlifeCue[] = [],
): Seasonality {
  const id = `animal-${number}`;
  // Residents are always "present"; visitors list the months they are here as their own window.
  const all: WindowRow[] = presence === 'resident' && !windows.some(([phase]) => phase === 'present')
    ? [['present', ALL_YEAR, 'Here all year'], ...windows]
    : windows;
  return {
    id,
    kingdom: 'animals',
    presence,
    activity,
    cues,
    windows: all.map(([phase, months, detail]) => ({ id: `${id}-${phase}`, phase, months, detail })),
  };
}

export const plantSeasonality: Seasonality[] = [
  plant(1, [['blooming', [3, 4], 'Hanging catkins'], ['fruiting', [9, 10, 11], 'Long acorns'], ['leafless', [12, 1, 2], 'Bare branches']]),
  plant(2, [['cones', [12, 1, 2], 'Pollen cones dust the paths']], ['fog']),
  plant(3, [['blooming', [3, 4, 5], 'Hanging catkins'], ['fruiting', [9, 10, 11], 'Pointed acorns']]),
  plant(4, [['blooming', [5, 6], 'Cream flower stalks'], ['fruiting', [9, 10, 11, 12], 'Black dates']]),
  plant(5, [['blooming', [6, 7], 'White flower clusters'], ['fruiting', [11, 12, 1], 'Red berries']]),
  plant(6, [['blooming', [3, 4, 5, 6], 'Pale lavender whorls']], ['afterRain']),
  plant(7, [['blooming', [3, 4, 5, 6, 7, 8], 'Orange trumpets']]),
  plant(8, [['blooming', [12, 1, 2, 3], 'Small yellow flowers'], ['fruiting', [9, 10, 11], 'Bay nuts']]),
  plant(9, [['leafColor', [10, 11], 'Bronze needles'], ['leafless', [12, 1, 2], 'Bare branches']]),
  plant(10, [['blooming', [2, 3, 4], 'Ball-shaped flowers'], ['leafColor', [10, 11], 'Yellow-brown leaves'], ['leafless', [12, 1], 'White bark, bare branches']]),
  plant(11, [['blooming', [3, 4, 5], 'Hanging catkins'], ['fruiting', [9, 10], 'Acorns'], ['leafless', [12, 1, 2], 'Bare branches']]),
  plant(12, [['blooming', [3, 4, 5], 'Magenta spikes']]),
  plant(13, [['blooming', [5, 6, 7], 'Fried-egg flowers']], ['sunshine']),
  plant(14, [['blooming', [5, 6], 'Candles of white flowers'], ['leafless', [7, 8], 'Bare by midsummer'], ['fruiting', [9, 10, 11], 'Big glossy seeds']]),
  plant(15, [['blooming', [3, 4, 5], 'Orange flower stalks'], ['fruiting', [10, 11, 12], 'Orange dates']]),
  plant(16, [['blooming', [3, 4, 5], 'White urn flowers'], ['fruiting', [10, 11, 12], 'Red-orange berries']]),
  plant(17, [['leafColor', [11, 12], 'Gold leaves, all at once'], ['leafless', [1, 2], 'Bare branches']]),
  plant(18, [['blooming', [3, 4, 5], 'Hanging catkins'], ['fruiting', [9, 10, 11], 'Slender acorns']]),
  plant(19, [['cones', [12, 1, 2], 'Duck-bill cones']]),
  plant(20, [['blooming', [4, 5, 6, 7], 'Stacked purple whorls']], ['afterRain']),
  plant(21, [['blooming', [3, 4, 5], 'Purple-veined petals']]),
  plant(22, [['blooming', [8, 9, 10], 'Scarlet tubes']]),
  plant(23, [['blooming', [4, 5, 6], 'Flower stalks']]),
  plant(24, [['blooming', [4, 5, 6], 'Tiny green flowers'], ['fruiting', [8, 9, 10], 'Berries, red to black']]),
  plant(25, [['blooming', [12, 1, 2, 3], 'Pink-white bells'], ['fruiting', [5, 6], 'Little apples']]),
  plant(26, [['blooming', [4, 5], 'Hanging catkins'], ['fruiting', [9, 10], 'Round acorns'], ['leafless', [12, 1, 2], 'Bare branches']]),
  plant(27, [['blooming', [2, 3, 4, 5, 6, 7, 8, 9], 'Orange cups, open in sun']], ['sunshine']),
  plant(28, [['blooming', [4, 5, 6, 7], 'White-lavender spikes']]),
  plant(29, [['cones', [12, 1, 2], 'Egg-sized cones']]),
  plant(30, [['blooming', [2, 3, 4, 5, 6], 'Yellow poppies']], ['sunshine']),
  plant(31, [['blooming', [4, 5], 'Yellow flower tassels'], ['leafColor', [10, 11], 'Gold, plate-sized leaves'], ['leafless', [12, 1, 2], 'Bare branches']]),
  plant(32, [['blooming', [2, 3, 4], 'Magenta on bare branches'], ['fruiting', [7, 8, 9], 'Purple pods'], ['leafless', [12, 1], 'Bare branches']]),
  plant(33, [['blooming', [6, 7, 8], 'Yellow flower stalks']]),
  plant(34, [['blooming', [3, 4, 5], 'Powder-blue clouds']]),
  plant(35, [['blooming', [4, 5, 6, 7, 8, 9], 'Flat white clusters']]),
  plant(36, [['blooming', [12, 1, 2], 'Silver catkins']]),
  plant(37, [['blooming', [9, 10, 11], 'Green flower balls'], ['fruiting', [12, 1, 2, 3], 'Black berries birds spread']]),
  plant(38, [['blooming', [12, 1, 2, 3, 4, 5], 'White puff flowers']]),
];

export const animalSeasonality: Seasonality[] = [
  animal(1, 'resident', 'nocturnal', [['withYoung', [5, 6, 7], 'Kits follow mom']]),
  animal(2, 'resident', 'diurnal', [['caching', [9, 10, 11], 'Burying acorns']]),
  animal(3, 'resident', 'diurnal', []),
  animal(4, 'resident', 'diurnal', [['nesting', [3, 4, 5, 6], 'Stick nests high up'], ['flocking', [11, 12, 1, 2], 'Big evening roosts']]),
  animal(5, 'resident', 'diurnal', [['nesting', [4, 5, 6], 'Quiet near the nest']]),
  animal(6, 'resident', 'diurnal', [['caching', [9, 10, 11], 'Burying acorns']]),
  animal(7, 'resident', 'diurnal', [['courting', [3, 4, 5], 'Toms gobble and strut'], ['withYoung', [5, 6, 7], 'Poults in tow']]),
  animal(8, 'resident', 'diurnal', [['withYoung', [4, 5, 6], 'Ducklings on the creek']]),
  animal(9, 'resident', 'crepuscular', [['courting', [10, 11], 'Bucks in the rut'], ['withYoung', [6, 7, 8], 'Spotted fawns']]),
  animal(10, 'resident', 'diurnal', [['present', [3, 4, 5, 6, 7, 8, 9, 10], 'Push-ups on sunny walls']], ['sunshine']),
  animal(11, 'resident', 'diurnal', [['courting', [11, 12, 1, 2], 'Males dive and chirp'], ['nesting', [12, 1, 2, 3, 4, 5], 'Tiny cup nests']]),
  animal(12, 'winterVisitor', 'diurnal', [['present', [10, 11, 12, 1, 2, 3, 4], 'Back for the winter']]),
  animal(13, 'resident', 'nocturnal', [['withYoung', [4, 5, 6, 7], 'Babies ride on mom']]),
  animal(14, 'resident', 'nocturnal', [['calling', [11, 12, 1, 2], 'Duets in the eucalyptus'], ['nesting', [1, 2, 3, 4], 'Nesting in old hawk nests']]),
  animal(15, 'resident', 'diurnal', [['courting', [1, 2, 3], 'Pairs circle together']], ['sunshine']),
  animal(16, 'resident', 'crepuscular', [['courting', [1, 2], 'Pairs travel together'], ['withYoung', [4, 5, 6], 'Pups near the den']]),
  // Here all year, but only out when the duff is wet: the afterRain cue, not the calendar, brings it into the row.
  animal(17, 'resident', 'nocturnal', [['present', ALL_YEAR, 'Out on wet redwood duff']], ['afterRain']),
  animal(18, 'resident', 'diurnal', [['nesting', [3, 4, 5, 6, 7], 'Nesting in shrubs']]),
  animal(19, 'resident', 'diurnal', [['flocking', [10, 11, 12, 1, 2], 'Small flocks on lawns'], ['nesting', [3, 4, 5, 6], 'Nesting in boxes and cavities']]),
  animal(20, 'resident', 'nocturnal', [['courting', [2, 3], 'Mating season'], ['withYoung', [5, 6, 7], 'Kits in a line']]),
  animal(21, 'resident', 'diurnal', [['nesting', [3, 4, 5, 6, 7, 8, 9], 'Flimsy twig nests']]),
  animal(22, 'resident', 'nocturnal', [['calling', [11, 12, 1, 2, 3], 'Chorus near the creek']], ['afterRain']),
  animal(23, 'resident', 'diurnal', [['flocking', [9, 10, 11, 12, 1, 2], 'Chattering flocks'], ['nesting', [3, 4, 5], 'Hanging sock nests']]),
  animal(24, 'passage', 'diurnal', [['passingThrough', [9, 10, 11], 'Heading to coastal groves']], ['sunshine']),
  animal(25, 'resident', 'nocturnal', [['calling', [1, 2, 3, 4], 'Bouncing-ball trill']]),
  animal(26, 'resident', 'diurnal', [['nesting', [4, 5, 6], 'Nesting high in oaks']]),
  animal(27, 'resident', 'diurnal', [['nesting', [3, 4, 5, 6], 'Mud nests under bridges']]),
  animal(28, 'resident', 'diurnal', [['caching', [9, 10, 11], 'Filling the granary tree']]),
  animal(29, 'resident', 'diurnal', [['calling', [2, 3, 4], 'Singing for territory'], ['nesting', [4, 5, 6], 'Nesting in oak cavities']]),
  animal(30, 'resident', 'diurnal', [['flocking', [7, 8, 9, 10], 'Flocks on seed heads']]),
  animal(31, 'resident', 'diurnal', [['flocking', [10, 11, 12, 1, 2], 'Murmurations at dusk']]),
  animal(32, 'resident', 'diurnal', []),
  animal(33, 'resident', 'diurnal', []),
  animal(34, 'resident', 'diurnal', [['present', [3, 4, 5, 6, 7, 8, 9, 10], 'Basking under logs']], ['sunshine']),
  animal(35, 'resident', 'diurnal', [['present', [2, 3, 4, 5, 6, 7, 8, 9, 10], 'Working the flowers']], ['sunshine']),
  animal(36, 'resident', 'crepuscular', [['withYoung', [3, 4, 5, 6, 7, 8], 'Young near the brush']]),
  // Oski: around for the school year, scarce in summer.
  animal(37, 'resident', 'diurnal', [['present', [1, 2, 3, 4, 5, 8, 9, 10, 11, 12], 'Game days and rallies']]),
];

/* ---------- conditions (stand-in for WeatherKit) ---------- */

/** Mid-month Berkeley sunrise / sunset, local time. Native: WeatherKit `SunEvents`. */
const SUN_TIMES: Record<MonthNumber, [sunrise: string, sunset: string]> = {
  1: ['07:23', '17:13'],
  2: ['07:00', '17:47'],
  3: ['07:15', '19:15'],
  4: ['06:35', '19:42'],
  5: ['06:01', '20:08'],
  6: ['05:47', '20:34'],
  7: ['06:00', '20:33'],
  8: ['06:25', '20:05'],
  9: ['06:52', '19:21'],
  10: ['07:20', '18:35'],
  11: ['06:52', '17:03'],
  12: ['07:16', '16:52'],
};

/** Mid-month sunrise and sunset, "07:16" / "16:52". */
export function sunTimes(month: MonthNumber): { sunrise: string; sunset: string } {
  const [sunrise, sunset] = SUN_TIMES[month];
  return { sunrise, sunset };
}

/** Average Berkeley daytime high, °F. */
const AVERAGE_HIGH_F: Record<MonthNumber, number> = {
  1: 57, 2: 60, 3: 63, 4: 65, 5: 68, 6: 71, 7: 71, 8: 72, 9: 74, 10: 70, 11: 63, 12: 57,
};

const DAY_PHASE_OFFSET_F = { dawn: -9, day: 0, dusk: -4, night: -7 } as const;
const SKY_OFFSET_F = { clear: 2, cloudy: 0, fog: -4, drizzle: -3, rain: -5 } as const;

/** Prototype controls for the explorations page. Native: the current `CampusConditions` from WeatherKit. */
export interface DemoConditionsInput {
  month: MonthNumber;
  sky: SkyCondition;
  rainedRecently: boolean;
  dayPhase: DayPhase;
}

/** What the feed shows as "today" in the prototype: a December drizzle after overnight rain. */
export const sampleTodayInput: DemoConditionsInput = { month: 12, sky: 'drizzle', rainedRecently: true, dayPhase: 'day' };

export function demoConditions({ month, sky, rainedRecently, dayPhase }: DemoConditionsInput): CampusConditions {
  const [sunrise, sunset] = SUN_TIMES[month];
  const isWet = sky === 'rain' || sky === 'drizzle';
  return {
    date: `2026-${String(month).padStart(2, '0')}-07`,
    sky,
    temperatureF: AVERAGE_HIGH_F[month] + DAY_PHASE_OFFSET_F[dayPhase] + SKY_OFFSET_F[sky],
    hoursSinceRain: isWet ? 0 : rainedRecently ? 9 : null,
    sunrise,
    sunset,
    dayPhase,
  };
}
