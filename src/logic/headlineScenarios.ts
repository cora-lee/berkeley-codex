import type { HeadlineScenario, NameSlot } from '../models/HeadlineScenario';
import type { SkyCondition } from '../models/Seasonality';

// EXPLORATION: the encouragement line at the top of the feed, for every mix of weather, light and season.
// Read top to bottom: the FIRST scenario whose `when` matches, and whose `{names}` can be filled, wins.
// So rarer, more specific moments sit above general ones, and the last entry always matches.
// Swift: a static `[HeadlineScenario]` array and `first(where:)`.
//
// House style: second person, one or two short sentences, a concrete thing to do or look for, no em dashes.
// `{names}` is always the object ("look for the {names}"): two names joined by "or" never meet a verb that has to agree.

const WET: SkyCondition[] = ['rain', 'drizzle'];
const DRY_SKY: SkyCondition[] = ['clear', 'cloudy', 'fog'];

const RAIN_ANIMALS: NameSlot = { kingdom: 'animals', boost: 'afterRain' };
const RAIN_PLANTS: NameSlot = { kingdom: 'plants', boost: 'afterRain' };
const SUN_ANIMALS: NameSlot = { kingdom: 'animals', boost: 'sunshine' };
const SUN_PLANTS: NameSlot = { kingdom: 'plants', boost: 'sunshine' };
const DAWN_ANIMALS: NameSlot = { kingdom: 'animals', boost: 'atDawn' };
const DUSK_ANIMALS: NameSlot = { kingdom: 'animals', boost: 'atDusk' };
const NIGHT_ANIMALS: NameSlot = { kingdom: 'animals', boost: 'atNight' };
const CALLING: NameSlot = { kingdom: 'animals', phase: ['calling'] };
const ANYTHING: NameSlot = {};
/** Daytime lines that send you to look: plants, so a night animal never gets named at noon. */
const DAYTIME_FIND: NameSlot = { kingdom: 'plants' };

export const headlineScenarios: HeadlineScenario[] = [
  /* ---------- rain out of season ---------- */
  {
    id: 'first-rains-wet',
    when: { season: ['firstRains'], sky: WET },
    names: RAIN_ANIMALS,
    line: 'First rains. Check the wet paths for the {names}.',
  },
  {
    id: 'first-rains-after',
    when: { season: ['firstRains'], rainedRecently: true },
    names: RAIN_ANIMALS,
    line: 'The first rain just fell. Look for the {names}.',
  },
  {
    id: 'first-rains-petrichor',
    when: { season: ['firstRains'], sky: WET },
    line: 'First rains. Breathe in that petrichor.',
  },
  {
    id: 'summer-rain',
    when: { season: ['drySeason'], sky: WET },
    names: RAIN_ANIMALS,
    line: 'Rare summer rain. Check damp paths for the {names}.',
  },

  /* ---------- wet now ---------- */
  {
    id: 'wet-sage',
    when: { season: ['wildflowerSeason'], sky: WET, dayPhase: ['day'] },
    names: RAIN_PLANTS,
    line: 'Rain wakes the scent of the {names}. Brush a leaf.',
  },
  {
    id: 'rain-night',
    when: { sky: ['rain'], dayPhase: ['night'] },
    names: RAIN_ANIMALS,
    line: 'Rainy night. Look for the {names} along Strawberry Creek.',
  },
  {
    id: 'drizzle-night',
    when: { sky: ['drizzle'], dayPhase: ['night'] },
    names: RAIN_ANIMALS,
    line: 'Drizzle after dark is prime time for the {names}.',
  },
  {
    id: 'wet-dusk',
    when: { sky: WET, dayPhase: ['dusk'] },
    names: RAIN_ANIMALS,
    line: 'Wet dusk. Watch the paths home for the {names}.',
  },
  {
    id: 'wet-dawn',
    when: { sky: WET, dayPhase: ['dawn'] },
    names: RAIN_ANIMALS,
    line: 'Wet dawn. The {names} may still be out.',
  },
  {
    id: 'rain-day',
    when: { sky: ['rain'] },
    names: RAIN_ANIMALS,
    line: 'Proper rain. Check redwood leaf litter for the {names}.',
  },
  {
    id: 'drizzle-day',
    when: { sky: ['drizzle'] },
    names: RAIN_ANIMALS,
    line: 'Wet out. Look for the {names}.',
  },
  {
    id: 'wet-plain',
    when: { sky: WET },
    line: 'Rain on campus. Look closely at wet bark and mushrooms.',
  },

  /* ---------- dry now, rained recently ---------- */
  {
    id: 'after-rain-dawn',
    when: { sky: DRY_SKY, rainedRecently: true, dayPhase: ['dawn'] },
    names: RAIN_ANIMALS,
    line: 'Dawn after rain: best time for the {names}.',
  },
  {
    id: 'after-rain-night',
    when: { sky: DRY_SKY, rainedRecently: true, dayPhase: ['night'] },
    names: RAIN_ANIMALS,
    line: 'Ground’s still wet. Look for the {names} tonight.',
  },
  {
    id: 'after-rain-dusk',
    when: { sky: DRY_SKY, rainedRecently: true, dayPhase: ['dusk'] },
    names: RAIN_ANIMALS,
    line: 'Damp evening. Look for the {names} at dark.',
  },
  {
    id: 'after-rain-sun',
    when: { sky: ['clear'], rainedRecently: true, dayPhase: ['day'] },
    names: RAIN_ANIMALS,
    line: 'Sun after rain. Check under damp logs for the {names}.',
  },
  {
    id: 'after-rain',
    when: { rainedRecently: true },
    names: RAIN_ANIMALS,
    line: 'It rained last night. Look for the {names} on wet ground.',
  },
  {
    id: 'after-rain-plain',
    when: { rainedRecently: true },
    line: 'Rinsed by rain. Look for fresh tracks in the mud.',
  },

  /* ---------- fog ---------- */
  {
    id: 'fog-drip',
    when: { sky: ['fog'], dayPhase: ['dawn', 'day'] },
    names: { boost: 'fog', count: 1 },
    line: 'Fog’s in. Stand under a {names} and feel it drip.',
  },
  {
    id: 'fog-night-calling',
    when: { sky: ['fog'], dayPhase: ['night', 'dusk'] },
    names: CALLING,
    line: 'Foggy night. Listen for the {names}.',
  },
  {
    id: 'fog-dawn',
    when: { sky: ['fog'], dayPhase: ['dawn'] },
    names: DAWN_ANIMALS,
    line: 'Foggy dawn. Watch for the {names}.',
  },
  {
    id: 'fog-summer',
    when: { sky: ['fog'], season: ['drySeason'] },
    line: 'Summer fog is Berkeley’s rain. Look for drops on spider webs.',
  },

  /* ---------- night ---------- */
  {
    id: 'night-calling',
    when: { dayPhase: ['night'] },
    names: CALLING,
    line: 'After dark, listen for the {names}.',
  },
  {
    id: 'night-cold',
    when: { dayPhase: ['night'], temperature: ['cold'] },
    names: NIGHT_ANIMALS,
    line: 'Cold night. Bring a light and look for the {names}.',
  },
  {
    id: 'night-clear',
    when: { dayPhase: ['night'], sky: ['clear'] },
    names: NIGHT_ANIMALS,
    line: 'Clear, still night. Walk slowly and look for the {names}.',
  },
  {
    id: 'night',
    when: { dayPhase: ['night'] },
    names: NIGHT_ANIMALS,
    line: 'Night shift: the {names}. Walk quietly by the creek.',
  },
  {
    id: 'night-clear-plain',
    when: { dayPhase: ['night'], sky: ['clear'] },
    line: 'Clear night. Look up as well as down.',
  },
  {
    id: 'night-plain',
    when: { dayPhase: ['night'] },
    line: 'Night on campus. Take it slow.',
  },

  /* ---------- dusk ---------- */
  {
    id: 'dusk-roost',
    when: { dayPhase: ['dusk'], season: ['firstRains', 'rainySeason'] },
    names: { kingdom: 'animals', phase: ['flocking'] },
    line: 'Sunset flocks gather to roost. Look for the {names}.',
  },
  {
    id: 'dusk-late-light',
    when: { dayPhase: ['dusk'], season: ['wildflowerSeason', 'drySeason'], temperature: ['mild', 'warm'] },
    names: DUSK_ANIMALS,
    line: 'Light lasts late. Watch the Glade’s edges for the {names}.',
  },
  {
    id: 'dusk-clear',
    when: { dayPhase: ['dusk'], sky: ['clear'] },
    names: DUSK_ANIMALS,
    line: 'Clear evening. Watch campus edges for the {names}.',
  },
  {
    id: 'dusk',
    when: { dayPhase: ['dusk'] },
    names: DUSK_ANIMALS,
    line: 'Light’s going. Watch for the {names}.',
  },
  {
    id: 'dusk-plain',
    when: { dayPhase: ['dusk'] },
    line: 'Last light. Take a slow loop.',
  },

  /* ---------- dawn ---------- */
  {
    id: 'dawn-cold',
    when: { dayPhase: ['dawn'], temperature: ['cold'] },
    names: DAWN_ANIMALS,
    line: 'Cold dawn. Go quietly for the {names}.',
  },
  {
    id: 'dawn-clear',
    when: { dayPhase: ['dawn'], sky: ['clear'], temperature: ['cold', 'cool'] },
    names: DAWN_ANIMALS,
    line: 'Crisp dawn. Look for the {names} before the crowds.',
  },
  {
    id: 'dawn',
    when: { dayPhase: ['dawn'] },
    names: DAWN_ANIMALS,
    line: 'Campus is empty. Look for the {names}.',
  },
  {
    id: 'dawn-chorus',
    when: { dayPhase: ['dawn'], season: ['wildflowerSeason'] },
    line: 'Spring dawn chorus. Count the birds you hear.',
  },
  {
    id: 'dawn-plain',
    when: { dayPhase: ['dawn'] },
    line: 'Campus is still empty. Go see what’s around.',
  },

  /* ---------- sun ---------- */
  {
    id: 'sun-wildflowers',
    when: { sky: ['clear'], dayPhase: ['day'], season: ['wildflowerSeason'] },
    names: SUN_PLANTS,
    line: 'Full sun. Go see the {names} wide open.',
  },
  {
    id: 'sun-plants',
    when: { sky: ['clear'], dayPhase: ['day'] },
    names: SUN_PLANTS,
    line: 'Sunny enough for the {names} to open. Go before the wind.',
  },
  {
    id: 'sun-warm-animals',
    when: { sky: ['clear'], dayPhase: ['day'], temperature: ['mild', 'warm'] },
    names: SUN_ANIMALS,
    line: 'Warm and sunny. Check walls and flower beds for the {names}.',
  },
  {
    id: 'sun-animals',
    when: { sky: ['clear'], dayPhase: ['day'] },
    names: SUN_ANIMALS,
    line: 'Sun’s out. Watch for the {names}.',
  },



  /* ---------- the calendar, by day (dawn, dusk and night lines above always win) ---------- */
  // Rarest news first: a migration or the acorn harvest beats another week of nesting.
  {
    id: 'migration',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'animals', phase: ['passingThrough'] },
    line: 'Migration is on. Watch for the {names} passing through.',
  },
  {
    id: 'acorns',
    when: { dayPhase: ['day'], season: ['firstRains', 'drySeason'] },
    names: { kingdom: 'animals', phase: ['caching'] },
    line: 'Acorn season. Watch where the {names} bury food.',
  },
  {
    id: 'fall-color',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'plants', phase: ['leafColor'] },
    line: 'Fall color. Catch the {names} turning.',
  },
  {
    id: 'fresh-blooms',
    when: { dayPhase: ['day'], season: ['wildflowerSeason'] },
    names: { kingdom: 'plants', phase: ['blooming'], status: 'starting' },
    line: 'Fresh blooms on the {names} this week.',
  },
  {
    id: 'courting',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'animals', phase: ['courting'] },
    line: 'Courting season. Watch the {names} pair up.',
  },
  {
    id: 'with-young',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'animals', phase: ['withYoung'] },
    line: 'Babies on campus. Give the {names} room.',
  },
  {
    id: 'nesting',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'animals', phase: ['nesting'] },
    line: 'Nesting season. Watch the {names} build from the path.',
  },
  {
    id: 'winter-bloom',
    when: { dayPhase: ['day'], season: ['rainySeason'] },
    names: { kingdom: 'plants', phase: ['blooming'] },
    line: 'Winter bloom. Look for flowers on the {names}.',
  },
  {
    id: 'just-starting',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'plants', status: 'starting' },
    line: 'Just starting: the {names}. Go find them.',
  },
  {
    id: 'last-chance',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'plants', status: 'ending' },
    line: 'Last chance this year for the {names}.',
  },
  {
    id: 'cones',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'plants', phase: ['cones'] },
    line: 'Cone season. Check under the {names}.',
  },
  {
    id: 'berries',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'plants', phase: ['fruiting'] },
    line: 'Berries are out on the {names}. Watch for birds.',
  },

  /* ---------- atmosphere, when nothing is news ---------- */
  {
    id: 'fog-photo',
    when: { sky: ['fog'], dayPhase: ['day'] },
    names: DAYTIME_FIND,
    line: 'Soft fog light. Photograph the {names}.',
  },
  {
    id: 'fog-plain',
    when: { sky: ['fog'] },
    line: 'Fog on the hills. Stop and listen.',
  },
  {
    id: 'sun-cold-plain',
    when: { sky: ['clear'], dayPhase: ['day'], temperature: ['cold', 'cool'], season: ['rainySeason'] },
    line: 'Cold and bright. Look up for birds on bare branches.',
  },
  {
    id: 'sun-break',
    when: { sky: ['clear'], dayPhase: ['day'], season: ['rainySeason'] },
    names: DAYTIME_FIND,
    line: 'A dry break in the {season}. Go find the {names}.',
  },
  {
    id: 'cloudy-photo',
    when: { sky: ['cloudy'], dayPhase: ['day'] },
    names: DAYTIME_FIND,
    line: 'Overcast and calm. Soft light for photos of the {names}.',
  },

  /* ---------- fallbacks ---------- */
  {
    id: 'cold-plain',
    when: { temperature: ['cold'] },
    line: 'Chilly out. Bundle up and take the long way.',
  },
  {
    id: 'hot-plain',
    when: { season: ['drySeason'], temperature: ['warm'] },
    line: 'Dry and warm. Go out early or late.',
  },
  {
    id: 'in-season',
    when: {},
    names: ANYTHING,
    line: 'In season now: the {names}.',
  },
  {
    id: 'quiet',
    when: {},
    line: 'Quiet week. Try a new path.',
  },
];
