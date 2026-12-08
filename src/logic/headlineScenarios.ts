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
    line: 'First rains of the season. After a dry summer, check the wet paths for the {names}.',
  },
  {
    id: 'first-rains-after',
    when: { season: ['firstRains'], rainedRecently: true },
    names: RAIN_ANIMALS,
    line: 'The first real rain just fell. Campus smells like wet earth, and the {names} may be out.',
  },
  {
    id: 'first-rains-petrichor',
    when: { season: ['firstRains'], sky: WET },
    line: 'First rains of the season. Breathe in: that’s petrichor, and the hills will start turning green.',
  },
  {
    id: 'summer-rain',
    when: { season: ['drySeason'], sky: WET },
    names: RAIN_ANIMALS,
    line: 'A rare summer rain. Check the damp paths for the {names} while it lasts.',
  },

  /* ---------- wet now ---------- */
  {
    id: 'wet-sage',
    when: { season: ['wildflowerSeason'], sky: WET, dayPhase: ['day'] },
    names: RAIN_PLANTS,
    line: 'Rain wakes up the scent of the {names}. Brush a leaf as you pass.',
  },
  {
    id: 'rain-night',
    when: { sky: ['rain'], dayPhase: ['night'] },
    names: RAIN_ANIMALS,
    line: 'Rainy night. Take a light along Strawberry Creek and look for the {names}.',
  },
  {
    id: 'drizzle-night',
    when: { sky: ['drizzle'], dayPhase: ['night'] },
    names: RAIN_ANIMALS,
    line: 'Drizzle after dark is prime time for the {names}. Walk slowly and watch the paths.',
  },
  {
    id: 'wet-dusk',
    when: { sky: WET, dayPhase: ['dusk'] },
    names: RAIN_ANIMALS,
    line: 'Wet and getting dark. Check the paths on your way home for the {names}.',
  },
  {
    id: 'wet-dawn',
    when: { sky: WET, dayPhase: ['dawn'] },
    names: RAIN_ANIMALS,
    line: 'A wet dawn. Watch your step: the {names} may still be out from the night.',
  },
  {
    id: 'rain-day',
    when: { sky: ['rain'] },
    names: RAIN_ANIMALS,
    line: 'Proper rain today. Look in the leaf litter under the redwoods for the {names}.',
  },
  {
    id: 'drizzle-day',
    when: { sky: ['drizzle'] },
    names: RAIN_ANIMALS,
    line: 'It’s wet out, so the {names} may come out.',
  },
  {
    id: 'wet-plain',
    when: { sky: WET },
    line: 'Rain on campus. Wet bark, puddles and mushrooms are all worth a closer look.',
  },

  /* ---------- dry now, rained recently ---------- */
  {
    id: 'after-rain-dawn',
    when: { sky: DRY_SKY, rainedRecently: true, dayPhase: ['dawn'] },
    names: RAIN_ANIMALS,
    line: 'Dawn after a night of rain is the best time for the {names}. Go before the paths dry.',
  },
  {
    id: 'after-rain-night',
    when: { sky: DRY_SKY, rainedRecently: true, dayPhase: ['night'] },
    names: RAIN_ANIMALS,
    line: 'The ground’s still wet from the rain. Good night to look for the {names}.',
  },
  {
    id: 'after-rain-dusk',
    when: { sky: DRY_SKY, rainedRecently: true, dayPhase: ['dusk'] },
    names: RAIN_ANIMALS,
    line: 'Damp evening after the rain. The {names} will be out as it gets dark.',
  },
  {
    id: 'after-rain-sun',
    when: { sky: ['clear'], rainedRecently: true, dayPhase: ['day'] },
    names: RAIN_ANIMALS,
    line: 'Sun after rain. Look under damp logs for the {names} before it all dries out.',
  },
  {
    id: 'after-rain',
    when: { rainedRecently: true },
    names: RAIN_ANIMALS,
    line: 'It rained last night, so the {names} may still be out on the wet ground.',
  },
  {
    id: 'after-rain-plain',
    when: { rainedRecently: true },
    line: 'Everything’s rinsed after the rain. Good day for sharp photos and fresh tracks in the mud.',
  },

  /* ---------- fog ---------- */
  {
    id: 'fog-drip',
    when: { sky: ['fog'], dayPhase: ['dawn', 'day'] },
    names: { boost: 'fog', count: 1 },
    line: 'Fog’s in. Stand under a {names} and you’ll feel it drip like rain.',
  },
  {
    id: 'fog-night-calling',
    when: { sky: ['fog'], dayPhase: ['night', 'dusk'] },
    names: CALLING,
    line: 'Foggy night. Stop and listen for the {names} calling through it.',
  },
  {
    id: 'fog-dawn',
    when: { sky: ['fog'], dayPhase: ['dawn'] },
    names: DAWN_ANIMALS,
    line: 'Foggy dawn, quiet campus. Go slowly and watch for the {names}.',
  },
  {
    id: 'fog-summer',
    when: { sky: ['fog'], season: ['drySeason'] },
    line: 'Summer fog is Berkeley’s dry-season rain. Look for drops on spider webs and redwood needles.',
  },

  /* ---------- night ---------- */
  {
    id: 'night-calling',
    when: { dayPhase: ['night'] },
    names: CALLING,
    line: 'After dark, stop and listen for the {names}. You’ll hear them before you see them.',
  },
  {
    id: 'night-cold',
    when: { dayPhase: ['night'], temperature: ['cold'] },
    names: NIGHT_ANIMALS,
    line: 'Cold night, but still worth a walk. Bring a light and look for the {names}.',
  },
  {
    id: 'night-clear',
    when: { dayPhase: ['night'], sky: ['clear'] },
    names: NIGHT_ANIMALS,
    line: 'Clear, still night. Take a slow walk with a light and look for the {names}.',
  },
  {
    id: 'night',
    when: { dayPhase: ['night'] },
    names: NIGHT_ANIMALS,
    line: 'Campus has a night shift: the {names}. Walk quietly near the creek.',
  },
  {
    id: 'night-clear-plain',
    when: { dayPhase: ['night'], sky: ['clear'] },
    line: 'Clear night. Away from the street lamps, look up as well as down.',
  },
  {
    id: 'night-plain',
    when: { dayPhase: ['night'] },
    line: 'Night on campus. Things you’d never see by day are out now, so take it slow.',
  },

  /* ---------- dusk ---------- */
  {
    id: 'dusk-roost',
    when: { dayPhase: ['dusk'], season: ['firstRains', 'rainySeason'] },
    names: { kingdom: 'animals', phase: ['flocking'] },
    line: 'Watch the sky at sunset: big flocks gather before they roost. Look for the {names}.',
  },
  {
    id: 'dusk-late-light',
    when: { dayPhase: ['dusk'], season: ['wildflowerSeason', 'drySeason'], temperature: ['mild', 'warm'] },
    names: DUSK_ANIMALS,
    line: 'Light lasts late now. Stay out past sunset and watch the edges of the Glade for the {names}.',
  },
  {
    id: 'dusk-clear',
    when: { dayPhase: ['dusk'], sky: ['clear'] },
    names: DUSK_ANIMALS,
    line: 'Clear evening. As the light goes, watch the edges of campus for the {names}.',
  },
  {
    id: 'dusk',
    when: { dayPhase: ['dusk'] },
    names: DUSK_ANIMALS,
    line: 'Light’s going. Watch for the {names} on your way home.',
  },
  {
    id: 'dusk-plain',
    when: { dayPhase: ['dusk'] },
    line: 'Last light of the day. Good time for a slow loop before dinner.',
  },

  /* ---------- dawn ---------- */
  {
    id: 'dawn-cold',
    when: { dayPhase: ['dawn'], temperature: ['cold'] },
    names: DAWN_ANIMALS,
    line: 'Cold, early start. Go quietly and you may catch the {names}.',
  },
  {
    id: 'dawn-clear',
    when: { dayPhase: ['dawn'], sky: ['clear'], temperature: ['cold', 'cool'] },
    names: DAWN_ANIMALS,
    line: 'Crisp, clear dawn. Look for the {names} before the crowds arrive.',
  },
  {
    id: 'dawn',
    when: { dayPhase: ['dawn'] },
    names: DAWN_ANIMALS,
    line: 'Early start. Look for the {names} while campus is still empty.',
  },
  {
    id: 'dawn-chorus',
    when: { dayPhase: ['dawn'], season: ['wildflowerSeason'] },
    line: 'Spring dawn chorus. Stand still for a minute and count how many birds you hear.',
  },
  {
    id: 'dawn-plain',
    when: { dayPhase: ['dawn'] },
    line: 'Campus is still empty. Best time to see what’s around before the day starts.',
  },

  /* ---------- sun ---------- */
  {
    id: 'sun-wildflowers',
    when: { sky: ['clear'], dayPhase: ['day'], season: ['wildflowerSeason'] },
    names: SUN_PLANTS,
    line: 'Wildflower season in full sun. Go see the {names} while they’re wide open.',
  },
  {
    id: 'sun-plants',
    when: { sky: ['clear'], dayPhase: ['day'] },
    names: SUN_PLANTS,
    line: 'Sunny enough for the {names} to open up. Go before the afternoon wind picks up.',
  },
  {
    id: 'sun-warm-animals',
    when: { sky: ['clear'], dayPhase: ['day'], temperature: ['mild', 'warm'] },
    names: SUN_ANIMALS,
    line: 'Warm and sunny. Check sunny walls, flower beds and the sky for the {names}.',
  },
  {
    id: 'sun-animals',
    when: { sky: ['clear'], dayPhase: ['day'] },
    names: SUN_ANIMALS,
    line: 'Sun’s out. Find a warm spot and watch for the {names}.',
  },



  /* ---------- the calendar, by day (dawn, dusk and night lines above always win) ---------- */
  // Rarest news first: a migration or the acorn harvest beats another week of nesting.
  {
    id: 'migration',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'animals', phase: ['passingThrough'] },
    line: 'Migration is on. Watch for the {names} passing through on the way to the coast.',
  },
  {
    id: 'acorns',
    when: { dayPhase: ['day'], season: ['firstRains', 'drySeason'] },
    names: { kingdom: 'animals', phase: ['caching'] },
    line: 'Acorn season. Watch the {names} stash food, and see where they bury it.',
  },
  {
    id: 'fall-color',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'plants', phase: ['leafColor'] },
    line: 'Fall color is here. Catch the {names} turning before the next storm.',
  },
  {
    id: 'fresh-blooms',
    when: { dayPhase: ['day'], season: ['wildflowerSeason'] },
    names: { kingdom: 'plants', phase: ['blooming'], status: 'starting' },
    line: 'Fresh blooms this week on the {names}. Go find them while they’re new.',
  },
  {
    id: 'courting',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'animals', phase: ['courting'] },
    line: 'Courting season. Watch for the {names} pairing up.',
  },
  {
    id: 'with-young',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'animals', phase: ['withYoung'] },
    line: 'Babies on campus. Look for the {names} with young, and give them room.',
  },
  {
    id: 'nesting',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'animals', phase: ['nesting'] },
    line: 'Nesting season. Watch the {names} build, but stay on the path.',
  },
  {
    id: 'winter-bloom',
    when: { dayPhase: ['day'], season: ['rainySeason'] },
    names: { kingdom: 'plants', phase: ['blooming'] },
    line: 'Winter bloom. Look for flowers on the {names} while most of campus rests.',
  },
  {
    id: 'just-starting',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'plants', status: 'starting' },
    line: 'Just starting this week: the {names}. Take a detour and find them.',
  },
  {
    id: 'last-chance',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'plants', status: 'ending' },
    line: 'Last chance this year for the {names}. Go before they’re gone.',
  },
  {
    id: 'cones',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'plants', phase: ['cones'] },
    line: 'Cone season. Look on the ground under the {names} for fresh cones.',
  },
  {
    id: 'berries',
    when: { dayPhase: ['day'] },
    names: { kingdom: 'plants', phase: ['fruiting'] },
    line: 'Berries and seeds are out on the {names}. Watch which birds come to eat.',
  },

  /* ---------- atmosphere, when nothing is news ---------- */
  {
    id: 'fog-photo',
    when: { sky: ['fog'], dayPhase: ['day'] },
    names: DAYTIME_FIND,
    line: 'Fog makes soft, even light. Good day to photograph the {names}.',
  },
  {
    id: 'fog-plain',
    when: { sky: ['fog'] },
    line: 'Fog on the hills. Sound carries, so stop and listen for a minute.',
  },
  {
    id: 'sun-cold-plain',
    when: { sky: ['clear'], dayPhase: ['day'], temperature: ['cold', 'cool'], season: ['rainySeason'] },
    line: 'Cold and bright. Bare branches make birds easy to spot today, so look up.',
  },
  {
    id: 'sun-break',
    when: { sky: ['clear'], dayPhase: ['day'], season: ['rainySeason'] },
    names: DAYTIME_FIND,
    line: 'A dry break in the {season}. Make the most of it and go find the {names}.',
  },
  {
    id: 'cloudy-photo',
    when: { sky: ['cloudy'], dayPhase: ['day'] },
    names: DAYTIME_FIND,
    line: 'Overcast and calm. Soft light is kind to photos, so go find the {names}.',
  },

  /* ---------- fallbacks ---------- */
  {
    id: 'cold-plain',
    when: { temperature: ['cold'] },
    line: 'Chilly out, but campus is wide awake. Bundle up and take the long way.',
  },
  {
    id: 'hot-plain',
    when: { season: ['drySeason'], temperature: ['warm'] },
    line: 'Dry and warm. Go out early or late; at midday most animals wait in the shade.',
  },
  {
    id: 'in-season',
    when: {},
    names: ANYTHING,
    line: 'In season now: the {names}. A short walk is all it takes.',
  },
  {
    id: 'quiet',
    when: {},
    line: 'A quiet week on campus. Pick a path you’ve never taken.',
  },
];
