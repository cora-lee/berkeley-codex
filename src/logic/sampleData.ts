import type { CodexEntry } from '../models/CodexEntry';
import type { Post } from '../models/Post';
import type { NativeStatus, PlantGlyph, Species } from '../models/Species';
import type { User } from '../models/User';
import type { GeoCoordinate, Sighting } from '../models/CampusMap';
import { plantGuides } from './plantGuideData';
import { photoSource, shortPlace, timeAgo } from './plantGuide';
import { speciesHandle } from './codex';

/** Total species in the campus catalog. Only the first page is seeded here. */
export const CATALOG_TOTAL = 148;

type SpeciesRow = [
  number: number,
  commonName: string,
  scientificName: string,
  family: string,
  glyph: PlantGlyph,
  nativeStatus: NativeStatus,
  blooms: string,
  fieldNote: string,
  isRare: boolean,
];

const rows: SpeciesRow[] = [
  [1, 'Valley Oak', 'Quercus lobata', 'Fagaceae', 'oak', 'endemic', 'March – April', 'The largest North American oak. Deeply lobed leaves, acorns up to two inches long.', false],
  [2, 'Coast Redwood', 'Sequoia sempervirens', 'Cupressaceae', 'redwood', 'native', 'Winter cones', 'Pulls drinking water straight out of summer fog through its needles.', false],
  [3, 'Coast Live Oak', 'Quercus agrifolia', 'Fagaceae', 'oak', 'native', 'March – May', 'Evergreen and spiny-leaved. The oldest trees on campus pre-date the university.', false],
  [4, 'California Fan Palm', 'Washingtonia filifera', 'Arecaceae', 'palm', 'native', 'May – June', 'The only palm native to the western US. Keeps a skirt of dead fronds if left alone.', false],
  [5, 'Toyon', 'Heteromeles arbutifolia', 'Rosaceae', 'berry', 'endemic', 'June – July', 'Bright red winter berries gave Hollywood its name.', false],
  [6, 'Black Sage', 'Salvia mellifera', 'Lamiaceae', 'sage', 'endemic', 'March – June', 'Rub a leaf — the resin smells sharp and sweet. Bees love it.', false],
  [7, 'Sticky Monkeyflower', 'Diplacus aurantiacus', 'Phrymaceae', 'poppy', 'native', 'March – August', 'Touch the stigma and it snaps shut to trap pollen.', false],
  [8, 'California Bay Laurel', 'Umbellularia californica', 'Lauraceae', 'oval', 'endemic', 'December – May', 'Crush a leaf carefully — the scent is strong enough to cause headaches.', false],
  [9, 'Dawn Redwood', 'Metasequoia glyptostroboides', 'Cupressaceae', 'redwood', 'introduced', 'Spring cones', 'Known only from fossils until 1944. A deciduous conifer — it goes bronze in fall.', true],
  [10, 'Western Sycamore', 'Platanus racemosa', 'Platanaceae', 'maple', 'native', 'February – April', 'Patchwork white bark peels off in plates. Look for it along Strawberry Creek.', false],
  [11, 'Blue Oak', 'Quercus douglasii', 'Fagaceae', 'oak', 'endemic', 'March – May', 'Blue-grey leaves help it survive the hottest, driest hillsides.', false],
  [12, 'Hummingbird Sage', 'Salvia spathacea', 'Lamiaceae', 'fuchsia', 'endemic', 'March – May', 'Magenta flower spikes tuned for hummingbird beaks.', false],
  [13, 'Matilija Poppy', 'Romneya coulteri', 'Papaveraceae', 'poppy', 'native', 'May – July', 'Called the fried-egg plant. Largest flowers of any California native.', true],
  [14, 'California Buckeye', 'Aesculus californica', 'Sapindaceae', 'maple', 'endemic', 'May – June', 'Drops its leaves in early summer to survive drought — often the first bare tree on campus.', false],
  [15, 'Canary Island Date Palm', 'Phoenix canariensis', 'Arecaceae', 'palm', 'introduced', 'Spring', 'A pineapple-shaped trunk scar pattern gives it away from across the street.', false],
  [16, 'Pacific Madrone', 'Arbutus menziesii', 'Ericaceae', 'berry', 'native', 'March – May', 'Smooth red bark peels to reveal green skin underneath.', false],
  [17, 'Ginkgo', 'Ginkgo biloba', 'Ginkgoaceae', 'ginkgo', 'introduced', 'Spring', 'A living fossil. Every ginkgo on campus drops its leaves on nearly the same day.', false],
  [18, 'Interior Live Oak', 'Quercus wislizeni', 'Fagaceae', 'oak', 'endemic', 'March – May', 'Glossy flat leaves — easy to confuse with coast live oak, but no cupping.', false],
  [19, 'Incense Cedar', 'Calocedrus decurrens', 'Cupressaceae', 'redwood', 'native', 'Winter cones', 'Pencil wood. Cones look like tiny open duck bills.', false],
  [20, 'Cleveland Sage', 'Salvia clevelandii', 'Lamiaceae', 'sage', 'native', 'April – July', 'Stacked purple whorls along the stem. Smells strongest after rain.', false],
  [21, 'Douglas Iris', 'Iris douglasiana', 'Iridaceae', 'iris', 'native', 'March – May', 'Coastal iris with purple-veined petals. Spreads into wide clumps.', false],
  [22, 'California Fuchsia', 'Epilobium canum', 'Onagraceae', 'fuchsia', 'native', 'August – October', 'Blooms when almost nothing else does — a late-summer hummingbird lifeline.', false],
  [23, 'Mexican Fan Palm', 'Washingtonia robusta', 'Arecaceae', 'palm', 'introduced', 'Spring', 'Taller and skinnier than its native cousin. Can top 100 feet.', false],
  [24, 'Coffeeberry', 'Frangula californica', 'Rhamnaceae', 'berry', 'native', 'April – June', 'Berries go green, red, then black. Not actually coffee.', false],
  [25, 'Manzanita', 'Arctostaphylos manzanita', 'Ericaceae', 'manzanita', 'endemic', 'January – March', 'Name means "little apple" in Spanish. Twisting mahogany branches.', true],
  [26, 'Oregon White Oak', 'Quercus garryana', 'Fagaceae', 'oak', 'native', 'April – May', 'Round lobes, leathery leaves. Rare this far south.', false],
  [27, 'California Poppy', 'Eschscholzia californica', 'Papaveraceae', 'poppy', 'native', 'February – September', 'State flower, closes at night and on cloudy days.', false],
  [28, 'White Sage', 'Salvia apiana', 'Lamiaceae', 'sage', 'endemic', 'April – July', 'Silvery-white leaves reflect sun to keep the plant cool.', false],
  [29, 'Giant Sequoia', 'Sequoiadendron giganteum', 'Cupressaceae', 'redwood', 'endemic', 'Winter cones', 'The largest trees on Earth by volume. Spongy, fire-resistant bark.', false],
  [30, 'Bush Poppy', 'Dendromecon rigida', 'Papaveraceae', 'poppy', 'native', 'February – June', 'A shrub-sized poppy. Seeds need fire to germinate.', false],
  [31, 'Big-leaf Maple', 'Acer macrophyllum', 'Sapindaceae', 'maple', 'native', 'April – May', 'Leaves can be as wide as a dinner plate.', false],
  [32, 'Western Redbud', 'Cercis occidentalis', 'Fabaceae', 'redbud', 'native', 'February – April', 'Magenta flowers bloom straight off bare branches.', false],
  [33, 'Chilean Wine Palm', 'Jubaea chilensis', 'Arecaceae', 'palm', 'introduced', 'Summer', 'Thickest trunk of any palm. Slow-growing — this one is decades old.', true],
  [34, 'Blue Blossom', 'Ceanothus thyrsiflorus', 'Rhamnaceae', 'lilac', 'endemic', 'March – May', 'California lilac. Clouds of powder-blue flowers and a honey smell.', false],
  [35, 'Yarrow', 'Achillea millefolium', 'Asteraceae', 'yarrow', 'native', 'April – September', 'Feathery leaves. Used for centuries to stop bleeding.', false],
  [36, 'Coast Silktassel', 'Garrya elliptica', 'Garryaceae', 'oval', 'endemic', 'December – February', 'Long silver catkins drape the branches in winter.', false],
  [37, 'English Ivy', 'Hedera helix', 'Araliaceae', 'maple', 'introduced', 'September – November', 'Glossy lobed leaves that climb trunks and carpet the creek banks. Invasive: it shades out the natives underneath.', false],
  [38, 'Tasmanian Blue Gum', 'Eucalyptus globulus', 'Myrtaceae', 'eucalyptus', 'introduced', 'December – May', 'Peeling bark and sickle-shaped leaves that smell of menthol when crushed. Planted across California in the 1800s.', false],
];

export const seedSpecies: Species[] = rows.map(
  ([number, commonName, scientificName, family, glyph, nativeStatus, blooms, fieldNote, isRare]) => ({
    id: `species-${number}`,
    number,
    commonName,
    scientificName,
    family,
    glyph,
    nativeStatus,
    blooms,
    fieldNote,
    isRare,
  }),
);

const undiscovered = new Set([3, 5, 10, 14, 17, 21, 24, 27, 31, 32, 35, 36, 37]);

const foundPlaces = ['Faculty Glade', 'Memorial Glade', 'Botanical Garden', 'Strawberry Creek', 'Sather Tower', 'Eucalyptus Grove'];
const foundDays = ['Sep 14', 'Sep 21', 'Oct 02', 'Oct 09', 'Oct 17', 'Oct 30', 'Nov 06', 'Nov 15'];

export const seedCodex: CodexEntry[] = seedSpecies.map((species, index) => {
  const collected = !undiscovered.has(species.number);
  return {
    id: `entry-${species.number}`,
    speciesId: species.id,
    status: collected ? 'collected' : 'undiscovered',
    foundAt: collected ? foundPlaces[index % foundPlaces.length] : undefined,
    foundOn: collected ? foundDays[index % foundDays.length] : undefined,
  };
});

const featuredPosts: Post[] = [
  {
    id: 'post-1',
    speciesHandle: 'coast_live_oak',
    speciesId: 'species-3',
    location: 'Faculty Glade',
    photo: { kind: 'asset', name: 'photoCoastLiveOak' },
    authorHandle: 'oski',
    postedAgo: '2h',
    likeCount: 214,
    collectedByCount: 41,
    isLiked: false,
    isBookmarked: false,
  },
  {
    id: 'post-2',
    speciesHandle: 'california_poppy',
    speciesId: 'species-27',
    location: 'Botanical Garden',
    photo: { kind: 'asset', name: 'photoCaliforniaPoppy' },
    authorHandle: 'bearcub',
    caption: 'State flower, closes at night.',
    postedAgo: '5h',
    likeCount: 88,
    collectedByCount: 12,
    isLiked: false,
    isBookmarked: false,
  },
];

/**
 * Real recent photos people took around Berkeley (iNaturalist, Creative Commons), shown as feed posts.
 * At most two per species so the feed stays varied.
 */
const communityPosts: Post[] = (() => {
  const now = new Date();
  const perSpecies = new Map<string, number>();
  return plantGuides
    .flatMap((guide) => guide.photos)
    .filter((photo) => photo.place.includes('Berkeley') && photo.observedOn >= '2026-06-01')
    .sort((a, b) => b.observedOn.localeCompare(a.observedOn))
    .filter((photo) => {
      const count = perSpecies.get(photo.speciesId) ?? 0;
      perSpecies.set(photo.speciesId, count + 1);
      return count < 2;
    })
    .slice(0, 16)
    .flatMap((photo): Post[] => {
      const species = seedSpecies.find((s) => s.id === photo.speciesId);
      if (!species) return [];
      return [
        {
          id: `post-${photo.id}`,
          speciesHandle: speciesHandle(species),
          speciesId: species.id,
          location: shortPlace(photo.place),
          photo: photoSource(photo, 'medium'),
          authorHandle: photo.observerHandle,
          postedAgo: timeAgo(photo.observedOn, now),
          likeCount: 12 + (photo.photoId % 180),
          collectedByCount: 3 + (photo.photoId % 37),
          isLiked: false,
          isBookmarked: false,
        },
      ];
    });
})();

export const seedPosts: Post[] = [...featuredPosts, ...communityPosts];

export const currentUser: User = {
  id: 'user-oski',
  handle: 'oski',
  joined: 'Sep 2026',
  hometown: 'Berkeley, CA',
  avatarGlyph: 'oak',
  avatarPhoto: 'avatarUser',
};

export const USER_POST_COUNT = 7;

/** The species the prototype camera "identifies". */
export const DEMO_IDENTIFICATION = {
  speciesId: 'species-14',
  confidence: 0.94,
  foundAt: 'Memorial Glade',
} as const;

type SightingRow = [place: string, latitude: number, longitude: number, speciesNumber: number, spottedBy: string, spottedAgo: string];

/**
 * Plants other people have already pinned around campus. Real coordinates on open ground
 * (lawns and woods from the OpenStreetMap campus model); species are sample data.
 */
const sightingRows: SightingRow[] = [
  ['Strawberry Creek', 37.870083, -122.261353, 37, 'creekside_jo', '2h'],
  ['Strawberry Creek', 37.870191, -122.260056, 37, 'mossbot', '1d'],
  ['Faculty Glade', 37.87191, -122.256664, 37, 'cal_botany', '3d'],
  ['Eucalyptus Grove', 37.870969, -122.264528, 38, 'fogcatcher', '40m'],
  ['Eucalyptus Grove', 37.871132, -122.264221, 38, 'leafpeeper', '5h'],
  ['Memorial Glade', 37.873158, -122.259578, 14, 'glade_walker', '20m'],
  ['Memorial Glade', 37.873429, -122.258849, 27, 'bearcub', '1h'],
  ['Women\'s Faculty Club', 37.872633, -122.254445, 16, 'golden_bear', '12m'],
  ['Edwards Stadium', 37.86907, -122.263071, 11, 'strawberry_kat', '1d'],
  ['Memorial Glade', 37.872859, -122.260454, 17, 'glade_walker', '40m'],
  ['Edwards Stadium', 37.869034, -122.264607, 1, 'leafpeeper', '2d'],
  ['Eucalyptus Grove', 37.871512, -122.265438, 26, 'mossbot', '1h'],
  ['Haviland Hall', 37.873691, -122.262081, 6, 'cal_botany', '3d'],
  ['Mulford Hall', 37.872769, -122.263083, 14, 'fogcatcher', '2h'],
  ['Mulford Hall', 37.872335, -122.264221, 12, 'acorn_annie', '5d'],
  ['Hearst Mining Circle', 37.874885, -122.256471, 10, 'sproul_sam', '3h'],
  ['Valley Life Sciences', 37.872262, -122.261467, 31, 'redwood_rae', '1w'],
  ['Women\'s Faculty Club', 37.870879, -122.254149, 17, 'pollinator_pat', '5h'],
  ['Eucalyptus Grove', 37.871304, -122.263663, 36, 'sather_steps', '3m'],
  ['Women\'s Faculty Club', 37.871665, -122.255401, 9, 'creekside_jo', '8h'],
  ['Sproul Plaza', 37.870273, -122.259293, 3, 'oski', '12m'],
  ['Sather Tower', 37.871656, -122.257916, 11, 'bearcub', '1d'],
  ['Women\'s Faculty Club', 37.869947, -122.254286, 23, 'golden_bear', '40m'],
  ['Valley Life Sciences', 37.871864, -122.261159, 31, 'strawberry_kat', '2d'],
  ['Dwinelle Hall', 37.87002, -122.260067, 17, 'glade_walker', '1h'],
  ['Strawberry Creek', 37.869938, -122.260932, 10, 'leafpeeper', '3d'],
  ['Memorial Glade', 37.87285, -122.258519, 27, 'mossbot', '2h'],
  ['Edwards Stadium', 37.869594, -122.264016, 35, 'cal_botany', '5d'],
  ['Women\'s Faculty Club', 37.872353, -122.254821, 3, 'fogcatcher', '3h'],
  ['Faculty Glade', 37.87143, -122.256414, 27, 'acorn_annie', '1w'],
  ['Mulford Hall', 37.872072, -122.264642, 2, 'sproul_sam', '5h'],
  ['Mulford Hall', 37.872145, -122.26578, 14, 'redwood_rae', '3m'],
  ['Haviland Hall', 37.87474, -122.26158, 23, 'pollinator_pat', '8h'],
  ['Strawberry Creek', 37.870381, -122.261774, 3, 'sather_steps', '12m'],
  ['Eucalyptus Grove', 37.87153, -122.264323, 24, 'creekside_jo', '1d'],
  ['Haviland Hall', 37.874406, -122.261023, 18, 'oski', '40m'],
  ['Valley Life Sciences', 37.870915, -122.262969, 9, 'bearcub', '2d'],
  ['Valley Life Sciences', 37.871376, -122.261114, 14, 'golden_bear', '1h'],
  ['Eucalyptus Grove', 37.870915, -122.26438, 2, 'strawberry_kat', '3d'],
  ['Faculty Glade', 37.870689, -122.257154, 4, 'glade_walker', '2h'],
  ['Faculty Glade', 37.871177, -122.257165, 10, 'leafpeeper', '5d'],
];

export const seedSightings: Sighting[] = sightingRows.map(([place, latitude, longitude, speciesNumber, spottedBy, spottedAgo], index) => ({
  id: `sighting-${index + 1}`,
  speciesId: `species-${speciesNumber}`,
  place,
  coordinate: { latitude, longitude },
  spottedBy,
  spottedAgo,
}));

/** Where the map puts the user when real GPS is off or they are off campus (Memorial Glade). */
export const DEMO_USER_COORDINATE: GeoCoordinate = { latitude: 37.872941, longitude: -122.259236 };
