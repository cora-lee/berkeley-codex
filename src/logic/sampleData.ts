import type { CodexEntry } from '../models/CodexEntry';
import type { Post } from '../models/Post';
import type { NativeStatus, PlantGlyph, Species } from '../models/Species';
import type { User } from '../models/User';
import type { MapPoint, Sighting } from '../models/CampusMap';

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
  [5, 'Toyon', 'Heteromeles arbutifolia', 'Rosaceae', 'oval', 'endemic', 'June – July', 'Bright red winter berries gave Hollywood its name.', false],
  [6, 'Black Sage', 'Salvia mellifera', 'Lamiaceae', 'sage', 'endemic', 'March – June', 'Rub a leaf — the resin smells sharp and sweet. Bees love it.', false],
  [7, 'Sticky Monkeyflower', 'Diplacus aurantiacus', 'Phrymaceae', 'poppy', 'native', 'March – August', 'Touch the stigma and it snaps shut to trap pollen.', false],
  [8, 'California Bay Laurel', 'Umbellularia californica', 'Lauraceae', 'oval', 'endemic', 'December – May', 'Crush a leaf carefully — the scent is strong enough to cause headaches.', false],
  [9, 'Dawn Redwood', 'Metasequoia glyptostroboides', 'Cupressaceae', 'redwood', 'introduced', 'Spring cones', 'Known only from fossils until 1944. A deciduous conifer — it goes bronze in fall.', true],
  [10, 'Western Sycamore', 'Platanus racemosa', 'Platanaceae', 'oak', 'native', 'February – April', 'Patchwork white bark peels off in plates. Look for it along Strawberry Creek.', false],
  [11, 'Blue Oak', 'Quercus douglasii', 'Fagaceae', 'oak', 'endemic', 'March – May', 'Blue-grey leaves help it survive the hottest, driest hillsides.', false],
  [12, 'Hummingbird Sage', 'Salvia spathacea', 'Lamiaceae', 'sage', 'endemic', 'March – May', 'Magenta flower spikes tuned for hummingbird beaks.', false],
  [13, 'Matilija Poppy', 'Romneya coulteri', 'Papaveraceae', 'poppy', 'native', 'May – July', 'Called the fried-egg plant. Largest flowers of any California native.', true],
  [14, 'California Buckeye', 'Aesculus californica', 'Sapindaceae', 'palm', 'endemic', 'May – June', 'Drops its leaves in early summer to survive drought — often the first bare tree on campus.', false],
  [15, 'Canary Island Date Palm', 'Phoenix canariensis', 'Arecaceae', 'palm', 'introduced', 'Spring', 'A pineapple-shaped trunk scar pattern gives it away from across the street.', false],
  [16, 'Pacific Madrone', 'Arbutus menziesii', 'Ericaceae', 'oval', 'native', 'March – May', 'Smooth red bark peels to reveal green skin underneath.', false],
  [17, 'Ginkgo', 'Ginkgo biloba', 'Ginkgoaceae', 'oval', 'introduced', 'Spring', 'A living fossil. Every ginkgo on campus drops its leaves on nearly the same day.', false],
  [18, 'Interior Live Oak', 'Quercus wislizeni', 'Fagaceae', 'oak', 'endemic', 'March – May', 'Glossy flat leaves — easy to confuse with coast live oak, but no cupping.', false],
  [19, 'Incense Cedar', 'Calocedrus decurrens', 'Cupressaceae', 'redwood', 'native', 'Winter cones', 'Pencil wood. Cones look like tiny open duck bills.', false],
  [20, 'Cleveland Sage', 'Salvia clevelandii', 'Lamiaceae', 'sage', 'native', 'April – July', 'Stacked purple whorls along the stem. Smells strongest after rain.', false],
  [21, 'Douglas Iris', 'Iris douglasiana', 'Iridaceae', 'sage', 'native', 'March – May', 'Coastal iris with purple-veined petals. Spreads into wide clumps.', false],
  [22, 'California Fuchsia', 'Epilobium canum', 'Onagraceae', 'poppy', 'native', 'August – October', 'Blooms when almost nothing else does — a late-summer hummingbird lifeline.', false],
  [23, 'Mexican Fan Palm', 'Washingtonia robusta', 'Arecaceae', 'palm', 'introduced', 'Spring', 'Taller and skinnier than its native cousin. Can top 100 feet.', false],
  [24, 'Coffeeberry', 'Frangula californica', 'Rhamnaceae', 'oval', 'native', 'April – June', 'Berries go green, red, then black. Not actually coffee.', false],
  [25, 'Manzanita', 'Arctostaphylos manzanita', 'Ericaceae', 'oval', 'endemic', 'January – March', 'Name means "little apple" in Spanish. Twisting mahogany branches.', true],
  [26, 'Oregon White Oak', 'Quercus garryana', 'Fagaceae', 'oak', 'native', 'April – May', 'Round lobes, leathery leaves. Rare this far south.', false],
  [27, 'California Poppy', 'Eschscholzia californica', 'Papaveraceae', 'poppy', 'native', 'February – September', 'State flower, closes at night and on cloudy days.', false],
  [28, 'White Sage', 'Salvia apiana', 'Lamiaceae', 'sage', 'endemic', 'April – July', 'Silvery-white leaves reflect sun to keep the plant cool.', false],
  [29, 'Giant Sequoia', 'Sequoiadendron giganteum', 'Cupressaceae', 'redwood', 'endemic', 'Winter cones', 'The largest trees on Earth by volume. Spongy, fire-resistant bark.', false],
  [30, 'Bush Poppy', 'Dendromecon rigida', 'Papaveraceae', 'poppy', 'native', 'February – June', 'A shrub-sized poppy. Seeds need fire to germinate.', false],
  [31, 'Big-leaf Maple', 'Acer macrophyllum', 'Sapindaceae', 'palm', 'native', 'April – May', 'Leaves can be as wide as a dinner plate.', false],
  [32, 'Western Redbud', 'Cercis occidentalis', 'Fabaceae', 'oval', 'native', 'February – April', 'Magenta flowers bloom straight off bare branches.', false],
  [33, 'Chilean Wine Palm', 'Jubaea chilensis', 'Arecaceae', 'palm', 'introduced', 'Summer', 'Thickest trunk of any palm. Slow-growing — this one is decades old.', true],
  [34, 'Blue Blossom', 'Ceanothus thyrsiflorus', 'Rhamnaceae', 'oval', 'endemic', 'March – May', 'California lilac. Clouds of powder-blue flowers and a honey smell.', false],
  [35, 'Yarrow', 'Achillea millefolium', 'Asteraceae', 'sage', 'native', 'April – September', 'Feathery leaves. Used for centuries to stop bleeding.', false],
  [36, 'Coast Silktassel', 'Garrya elliptica', 'Garryaceae', 'oval', 'endemic', 'December – February', 'Long silver catkins drape the branches in winter.', false],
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

const undiscovered = new Set([3, 5, 10, 14, 17, 21, 24, 27, 31, 32, 35, 36]);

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

export const seedPosts: Post[] = [
  {
    id: 'post-1',
    speciesHandle: 'coast_live_oak',
    speciesId: 'species-3',
    location: 'Faculty Glade',
    photo: 'photoCoastLiveOak',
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
    photo: 'photoCaliforniaPoppy',
    authorHandle: 'bearcub',
    caption: 'State flower, closes at night.',
    postedAgo: '5h',
    likeCount: 88,
    collectedByCount: 12,
    isLiked: false,
    isBookmarked: false,
  },
];

export const currentUser: User = {
  id: 'user-oski',
  handle: 'oski',
  joined: 'Sep 2026',
  hometown: 'Berkeley, CA',
  avatarGlyph: 'oak',
};

export const USER_POST_COUNT = 7;

/** The species the prototype camera "identifies". */
export const DEMO_IDENTIFICATION = {
  speciesId: 'species-14',
  confidence: 0.94,
  foundAt: 'Memorial Glade',
} as const;

/**
 * Where plants have been seen on campus, in campus-map meters (x east, y north).
 * Places are hand-placed against the OpenStreetMap campus model.
 */
export const seedSightings: Sighting[] = [
  { id: 'sighting-buckeye', speciesId: 'species-14', place: 'Memorial Glade', position: { x: -20, y: 222 } },
  { id: 'sighting-poppy', speciesId: 'species-27', place: 'Memorial Glade', position: { x: 44, y: 252 } },
  { id: 'sighting-sage', speciesId: 'species-6', place: 'Faculty Glade', position: { x: 242, y: 28 } },
  { id: 'sighting-valley-oak', speciesId: 'species-1', place: 'Faculty Glade', position: { x: 226, y: 92 } },
  { id: 'sighting-monkeyflower', speciesId: 'species-7', place: 'Sather Tower', position: { x: 150, y: 124 } },
  { id: 'sighting-ginkgo', speciesId: 'species-17', place: 'South Hall', position: { x: 98, y: 48 } },
  { id: 'sighting-redwood', speciesId: 'species-2', place: 'Strawberry Creek', position: { x: -178, y: -112 } },
  { id: 'sighting-toyon', speciesId: 'species-5', place: 'Strawberry Creek', position: { x: -70, y: -100 } },
  { id: 'sighting-manzanita', speciesId: 'species-25', place: 'Valley Life Sciences', position: { x: -276, y: 126 } },
  { id: 'sighting-palm', speciesId: 'species-4', place: 'Eucalyptus Grove', position: { x: -452, y: -24 } },
];

/** Where the prototype pretends the user is standing. NATIVE: CLLocationManager. */
export const DEMO_USER_LOCATION: MapPoint = { x: 10, y: 198 };
