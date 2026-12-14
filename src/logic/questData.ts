// Seed quests and badges. Spot coordinates are real open ground on campus (the same lawns and woods the
// plant pins use). Swift: bundled JSON decoded into `[Quest]` and `[Badge]`; progress comes from the backend.

import type { Badge, EarnedBadge, Quest, QuestPhoto, QuestSpot } from '../models/Quest';
import { guideFor, photoUrl } from './plantGuide';

type SpotRow = [name: string, place: string, latitude: number, longitude: number, prompt: string];

function spots(questId: string, rows: SpotRow[]): QuestSpot[] {
  return rows.map(([name, place, latitude, longitude, prompt], index) => ({
    id: `${questId}-spot-${index + 1}`,
    questId,
    number: index + 1,
    name,
    prompt,
    place,
    coordinate: { latitude, longitude },
  }));
}

export const seedQuests: Quest[] = [
  {
    id: 'quest-creek',
    title: 'Follow Strawberry Creek',
    shortTitle: 'Creek Walk',
    summary: 'Walk the creek upstream, from the eucalyptus to where it slips underground at Faculty Glade. Four stops, about 20 minutes.',
    theme: 'creek',
    seasons: [],
    badgeId: 'badge-creek',
    spots: spots('quest-creek', [
      ['Eucalyptus Grove crossing', 'Eucalyptus Grove', 37.870969, -122.264528, 'Where the creek runs under the eucalyptus. Find a stretch of bank that has been replanted.'],
      ['West Circle footbridge', 'Strawberry Creek', 37.870083, -122.261353, 'Stand on the footbridge and photograph the water below.'],
      ['Wickson Natural Area', 'Strawberry Creek', 37.870191, -122.260056, 'Look for a sycamore leaning over the water. Its bark peels in patches.'],
      ['Faculty Glade outfall', 'Faculty Glade', 37.870689, -122.257154, 'The creek’s last open stretch before it goes into the culvert.'],
    ]),
  },
  {
    id: 'quest-rain',
    title: 'After the Rain',
    shortTitle: 'After the Rain',
    summary: 'The day after a storm, campus comes alive at ground level. Find what the rain brought out. Look, don’t pick.',
    theme: 'rain',
    seasons: ['firstRains', 'rainySeason'],
    badgeId: 'badge-rain',
    spots: spots('quest-rain', [
      ['Grove floor', 'Eucalyptus Grove', 37.871512, -122.265438, 'Check under the leaf litter for mushrooms. Photograph one where it grows.'],
      ['North-facing trunks', 'Mulford Hall', 37.872145, -122.26578, 'Moss grows thickest on the shady side. Find a trunk covered in it.'],
      ['Haviland path', 'Haviland Hall', 37.874406, -122.261023, 'Banana slugs cross the paths after rain. Photograph one, and watch your step.'],
      ['Glade puddle', 'Memorial Glade', 37.873429, -122.258849, 'A puddle with the sky or a tree reflected in it.'],
    ]),
  },
  {
    id: 'quest-oak',
    title: 'Elders of the Glade',
    shortTitle: 'Old Oaks',
    summary: 'Some of campus’s oaks are older than the university. Visit four of them and the young ones planted to follow.',
    theme: 'oak',
    seasons: [],
    badgeId: 'badge-oak',
    spots: spots('quest-oak', [
      ['The Glade oak', 'Faculty Glade', 37.87191, -122.256664, 'The big coast live oak above the lawn. Photograph its trunk from close up.'],
      ['Mining Circle oaks', 'Hearst Mining Circle', 37.874885, -122.256471, 'Find an acorn or an oak gall on the ground under the trees.'],
      ['Haviland valley oak', 'Haviland Hall', 37.873691, -122.262081, 'Stand under it and photograph straight up into the canopy.'],
      ['The next generation', 'Mulford Hall', 37.872769, -122.263083, 'A young oak, planted to replace an old one. Look for its stake or tag.'],
    ]),
  },
  {
    id: 'quest-dusk',
    title: 'Dusk Watch',
    shortTitle: 'Dusk Watch',
    summary: 'Go out at sunset, when the day animals head in and the night ones wake up. Three stops, best in the half hour after sundown.',
    theme: 'dusk',
    seasons: [],
    badgeId: 'badge-dusk',
    spots: spots('quest-dusk', [
      ['Crow roost', 'Memorial Glade', 37.873158, -122.259578, 'Crows gather in the trees before dark. Photograph the roost.'],
      ['Stadium pines', 'Edwards Stadium', 37.86907, -122.263071, 'Great horned owls call from the tall pines. Photograph the trees against the sky.'],
      ['Grove at dusk', 'Eucalyptus Grove', 37.871304, -122.263663, 'Listen for wings or a call, then photograph where it came from. No flash.'],
    ]),
  },
  {
    id: 'quest-pollinator',
    title: 'Pollinator Path',
    shortTitle: 'Pollinators',
    summary: 'Bees, hoverflies and hummingbirds keep campus blooming. Find the flowers they work at four gardens.',
    theme: 'pollinator',
    seasons: [],
    badgeId: 'badge-pollinator',
    spots: spots('quest-pollinator', [
      ['Faculty Club garden', 'Women’s Faculty Club', 37.871665, -122.255401, 'Flowers with a bee or hoverfly on them.'],
      ['Campanile beds', 'Sather Tower', 37.871656, -122.257916, 'Something blooming in the beds around the tower.'],
      ['Native beds', 'Valley Life Sciences', 37.871864, -122.261159, 'The native garden: find a California poppy open in the sun.'],
      ['Sproul border', 'Sproul Plaza', 37.870273, -122.259293, 'A hummingbird, or the red tube flowers they visit.'],
    ]),
  },
];

export const seedBadges: Badge[] = [
  { id: 'badge-creek', name: 'Creek Keeper', citation: 'Walked Strawberry Creek from the grove to the glade.', theme: 'creek' },
  { id: 'badge-rain', name: 'Rain Walker', citation: 'Went looking the day after a storm, and found what came out.', theme: 'rain' },
  { id: 'badge-oak', name: 'Oak Elder', citation: 'Paid a visit to the oldest trees on campus.', theme: 'oak' },
  { id: 'badge-dusk', name: 'Night Watch', citation: 'Stayed out past sunset to see who wakes up.', theme: 'dusk' },
  { id: 'badge-pollinator', name: 'Pollinator Pal', citation: 'Found the flowers that keep campus buzzing.', theme: 'pollinator' },
];

/** A community photo of a plant, standing in for the student's own photo of a spot in the seed data. */
function standInPhoto(speciesId: string): string {
  const photo = guideFor(speciesId)?.photos[0];
  return photo ? photoUrl(photo, 'medium') : `${import.meta.env.BASE_URL}assets/photo-coast-live-oak.jpg`;
}

/** The student finished Pollinator Path in October and is halfway along the creek. */
export const seedQuestPhotos: QuestPhoto[] = [
  { id: 'qphoto-1', questId: 'quest-pollinator', spotId: 'quest-pollinator-spot-1', url: standInPhoto('species-20'), takenOn: '2026-10-04' },
  { id: 'qphoto-2', questId: 'quest-pollinator', spotId: 'quest-pollinator-spot-2', url: standInPhoto('species-12'), takenOn: '2026-10-04' },
  {
    id: 'qphoto-3',
    questId: 'quest-pollinator',
    spotId: 'quest-pollinator-spot-3',
    url: `${import.meta.env.BASE_URL}assets/photo-california-poppy.jpg`,
    takenOn: '2026-10-11',
  },
  { id: 'qphoto-4', questId: 'quest-pollinator', spotId: 'quest-pollinator-spot-4', url: standInPhoto('species-22'), takenOn: '2026-10-18' },
  { id: 'qphoto-5', questId: 'quest-creek', spotId: 'quest-creek-spot-1', url: standInPhoto('species-21'), takenOn: '2026-12-02' },
  { id: 'qphoto-6', questId: 'quest-creek', spotId: 'quest-creek-spot-2', url: standInPhoto('species-10'), takenOn: '2026-12-02' },
];

export const seedEarnedBadges: EarnedBadge[] = [{ badgeId: 'badge-pollinator', earnedOn: '2026-10-18' }];
