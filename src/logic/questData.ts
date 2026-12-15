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
    summary: 'Walk the creek upstream to Faculty Glade. Four stops, about 20 minutes.',
    theme: 'creek',
    seasons: [],
    badgeId: 'badge-creek',
    spots: spots('quest-creek', [
      ['Eucalyptus Grove crossing', 'Eucalyptus Grove', 37.870969, -122.264528, 'Find a replanted stretch of bank.'],
      ['West Circle footbridge', 'Strawberry Creek', 37.870083, -122.261353, 'Photograph the water from the footbridge.'],
      ['Wickson Natural Area', 'Strawberry Creek', 37.870191, -122.260056, 'Find a sycamore with patchy, peeling bark.'],
      ['Faculty Glade outfall', 'Faculty Glade', 37.870689, -122.257154, 'The creek’s last open stretch before the culvert.'],
    ]),
  },
  {
    id: 'quest-rain',
    title: 'After the Rain',
    shortTitle: 'After the Rain',
    summary: 'The day after a storm, find what the rain brought out.',
    theme: 'rain',
    seasons: ['firstRains', 'rainySeason'],
    badgeId: 'badge-rain',
    spots: spots('quest-rain', [
      ['Grove floor', 'Eucalyptus Grove', 37.871512, -122.265438, 'Photograph a mushroom in the leaf litter.'],
      ['North-facing trunks', 'Mulford Hall', 37.872145, -122.26578, 'Find a trunk covered in moss.'],
      ['Haviland path', 'Haviland Hall', 37.874406, -122.261023, 'Photograph a banana slug. Watch your step.'],
      ['Glade puddle', 'Memorial Glade', 37.873429, -122.258849, 'A puddle reflecting sky or a tree.'],
    ]),
  },
  {
    id: 'quest-oak',
    title: 'Elders of the Glade',
    shortTitle: 'Old Oaks',
    summary: 'Visit oaks older than the university, and a young one planted to follow.',
    theme: 'oak',
    seasons: [],
    badgeId: 'badge-oak',
    spots: spots('quest-oak', [
      ['The Glade oak', 'Faculty Glade', 37.87191, -122.256664, 'Photograph the big coast live oak’s trunk up close.'],
      ['Mining Circle oaks', 'Hearst Mining Circle', 37.874885, -122.256471, 'Find an acorn or oak gall under the trees.'],
      ['Haviland valley oak', 'Haviland Hall', 37.873691, -122.262081, 'Photograph straight up into the canopy.'],
      ['The next generation', 'Mulford Hall', 37.872769, -122.263083, 'A young replacement oak. Look for its tag.'],
    ]),
  },
  {
    id: 'quest-dusk',
    title: 'Dusk Watch',
    shortTitle: 'Dusk Watch',
    summary: 'Catch the night animals waking. Best in the half hour after sundown.',
    theme: 'dusk',
    seasons: [],
    badgeId: 'badge-dusk',
    spots: spots('quest-dusk', [
      ['Crow roost', 'Memorial Glade', 37.873158, -122.259578, 'Photograph crows gathering to roost.'],
      ['Stadium pines', 'Edwards Stadium', 37.86907, -122.263071, 'Great horned owls call here. Photograph the pines against the sky.'],
      ['Grove at dusk', 'Eucalyptus Grove', 37.871304, -122.263663, 'Photograph where a call came from. Keep the flash off.'],
    ]),
  },
  {
    id: 'quest-pollinator',
    title: 'Pollinator Path',
    shortTitle: 'Pollinators',
    summary: 'Find the flowers bees and hummingbirds visit at four gardens.',
    theme: 'pollinator',
    seasons: [],
    badgeId: 'badge-pollinator',
    spots: spots('quest-pollinator', [
      ['Faculty Club garden', 'Women’s Faculty Club', 37.871665, -122.255401, 'Flowers with a bee or hoverfly on them.'],
      ['Campanile beds', 'Sather Tower', 37.871656, -122.257916, 'Something blooming by the tower.'],
      ['Native beds', 'Valley Life Sciences', 37.871864, -122.261159, 'An open California poppy.'],
      ['Sproul border', 'Sproul Plaza', 37.870273, -122.259293, 'A hummingbird or its red tube flowers.'],
    ]),
  },
];

export const seedBadges: Badge[] = [
  { id: 'badge-creek', name: 'Creek Keeper', citation: 'Walked Strawberry Creek.', theme: 'creek' },
  { id: 'badge-rain', name: 'Rain Walker', citation: 'Found what the storm brought out.', theme: 'rain' },
  { id: 'badge-oak', name: 'Oak Elder', citation: 'Visited campus’s oldest trees.', theme: 'oak' },
  { id: 'badge-dusk', name: 'Night Watch', citation: 'Stayed out past sunset.', theme: 'dusk' },
  { id: 'badge-pollinator', name: 'Pollinator Pal', citation: 'Found the pollinators’ flowers.', theme: 'pollinator' },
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
