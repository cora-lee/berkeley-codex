import type { CodexEntry } from '../models/CodexEntry';
import type { IdentificationResult } from '../models/Camera';
import type { Post } from '../models/Post';
import type { NativeStatus, PlantGlyph, Species, SpeciesGroup } from '../models/Species';
import type { User } from '../models/User';
import type { PhotoTag, PhotoTagRole } from '../models/Photo';
import type { GeoCoordinate, Sighting } from '../models/CampusMap';
import { plantGuides } from './plantGuideData';
import { photoSource, shortPlace, timeAgo } from './plantGuide';
import { localIsoDate } from './demoTimeline';
import { speciesHandle } from './codex';
import { seedAnimals } from './animalData';
import { animalPhotos } from './animalPhotoData';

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
  group: SpeciesGroup,
];

const rows: SpeciesRow[] = [
  [1, 'Valley Oak', 'Quercus lobata', 'Fagaceae', 'oak', 'endemic', 'March – April', 'Largest North American oak. Deeply lobed leaves, two-inch acorns.', false, 'plant'],
  [2, 'Coast Redwood', 'Sequoia sempervirens', 'Cupressaceae', 'redwood', 'native', 'Winter cones', 'Drinks summer fog through its needles.', false, 'plant'],
  [3, 'Coast Live Oak', 'Quercus agrifolia', 'Fagaceae', 'oak', 'native', 'March – May', 'Evergreen and spiny-leaved. Some on campus predate the university.', false, 'plant'],
  [4, 'California Fan Palm', 'Washingtonia filifera', 'Arecaceae', 'palm', 'native', 'May – June', 'The West’s only native palm. Wears a skirt of dead fronds.', false, 'plant'],
  [5, 'Toyon', 'Heteromeles arbutifolia', 'Rosaceae', 'berry', 'endemic', 'June – July', 'Red winter berries gave Hollywood its name.', false, 'plant'],
  [6, 'Black Sage', 'Salvia mellifera', 'Lamiaceae', 'sage', 'endemic', 'March – June', 'Leaves smell sharp and sweet. Bees love it.', false, 'plant'],
  [7, 'Sticky Monkeyflower', 'Diplacus aurantiacus', 'Phrymaceae', 'poppy', 'native', 'March – August', 'Orange flowers. Touch the stigma and it snaps shut.', false, 'plant'],
  [8, 'California Bay Laurel', 'Umbellularia californica', 'Lauraceae', 'oval', 'endemic', 'December – May', 'Crushed leaves smell strong enough to cause headaches.', false, 'plant'],
  [9, 'Dawn Redwood', 'Metasequoia glyptostroboides', 'Cupressaceae', 'redwood', 'introduced', 'Spring cones', 'Known only from fossils until 1944. Turns bronze in fall.', true, 'plant'],
  [10, 'Western Sycamore', 'Platanus racemosa', 'Platanaceae', 'maple', 'native', 'February – April', 'Patchwork white bark. Grows along Strawberry Creek.', false, 'plant'],
  [11, 'Blue Oak', 'Quercus douglasii', 'Fagaceae', 'oak', 'endemic', 'March – May', 'Blue-grey leaves built for hot, dry hillsides.', false, 'plant'],
  [12, 'Hummingbird Sage', 'Salvia spathacea', 'Lamiaceae', 'fuchsia', 'endemic', 'March – May', 'Magenta flower spikes tuned for hummingbird beaks.', false, 'plant'],
  [13, 'Matilija Poppy', 'Romneya coulteri', 'Papaveraceae', 'poppy', 'native', 'May – July', 'The fried-egg plant: California’s largest native flowers.', true, 'plant'],
  [14, 'California Buckeye', 'Aesculus californica', 'Sapindaceae', 'maple', 'endemic', 'May – June', 'Goes bare by early summer to ride out drought.', false, 'plant'],
  [15, 'Canary Island Date Palm', 'Phoenix canariensis', 'Arecaceae', 'palm', 'introduced', 'Spring', 'Pineapple-patterned trunk, easy to spot across the street.', false, 'plant'],
  [16, 'Pacific Madrone', 'Arbutus menziesii', 'Ericaceae', 'berry', 'native', 'March – May', 'Red bark peels back to smooth green.', false, 'plant'],
  [17, 'Ginkgo', 'Ginkgo biloba', 'Ginkgoaceae', 'ginkgo', 'introduced', 'Spring', 'Living fossil. Fan leaves that drop all at once in fall.', false, 'plant'],
  [18, 'Interior Live Oak', 'Quercus wislizeni', 'Fagaceae', 'oak', 'endemic', 'March – May', 'Like coast live oak, with glossy leaves that lie flat.', false, 'plant'],
  [19, 'Incense Cedar', 'Calocedrus decurrens', 'Cupressaceae', 'redwood', 'native', 'Winter cones', 'Pencil wood. Cones like tiny open duck bills.', false, 'plant'],
  [20, 'Cleveland Sage', 'Salvia clevelandii', 'Lamiaceae', 'sage', 'native', 'April – July', 'Stacked purple whorls. Smells strongest after rain.', false, 'plant'],
  [21, 'Douglas Iris', 'Iris douglasiana', 'Iridaceae', 'iris', 'native', 'March – May', 'Purple-veined petals in wide clumps.', false, 'plant'],
  [22, 'California Fuchsia', 'Epilobium canum', 'Onagraceae', 'fuchsia', 'native', 'August – October', 'Red tubes in late summer, a hummingbird lifeline.', false, 'plant'],
  [23, 'Mexican Fan Palm', 'Washingtonia robusta', 'Arecaceae', 'palm', 'introduced', 'Spring', 'Tall and skinny, topping 100 feet.', false, 'plant'],
  [24, 'Coffeeberry', 'Frangula californica', 'Rhamnaceae', 'berry', 'native', 'April – June', 'Berries ripen green, red, then black.', false, 'plant'],
  [25, 'Manzanita', 'Arctostaphylos manzanita', 'Ericaceae', 'manzanita', 'endemic', 'January – March', 'Twisting mahogany branches. Spanish for "little apple."', true, 'plant'],
  [26, 'Oregon White Oak', 'Quercus garryana', 'Fagaceae', 'oak', 'native', 'April – May', 'Round lobes, leathery leaves. Rare this far south.', false, 'plant'],
  [27, 'California Poppy', 'Eschscholzia californica', 'Papaveraceae', 'poppy', 'native', 'February – September', 'State flower, closes at night and on cloudy days.', false, 'plant'],
  [28, 'White Sage', 'Salvia apiana', 'Lamiaceae', 'sage', 'endemic', 'April – July', 'Silvery-white leaves that reflect the sun.', false, 'plant'],
  [29, 'Giant Sequoia', 'Sequoiadendron giganteum', 'Cupressaceae', 'redwood', 'endemic', 'Winter cones', 'Earth’s largest tree by volume. Spongy, fire-resistant bark.', false, 'plant'],
  [30, 'Bush Poppy', 'Dendromecon rigida', 'Papaveraceae', 'poppy', 'native', 'February – June', 'Shrub-sized yellow poppy. Seeds sprout after fire.', false, 'plant'],
  [31, 'Big-leaf Maple', 'Acer macrophyllum', 'Sapindaceae', 'maple', 'native', 'April – May', 'Leaves as wide as a dinner plate.', false, 'plant'],
  [32, 'Western Redbud', 'Cercis occidentalis', 'Fabaceae', 'redbud', 'native', 'February – April', 'Magenta flowers bloom straight off bare branches.', false, 'plant'],
  [33, 'Chilean Wine Palm', 'Jubaea chilensis', 'Arecaceae', 'palm', 'introduced', 'Summer', 'Thickest trunk of any palm, decades in the making.', true, 'plant'],
  [34, 'Blue Blossom', 'Ceanothus thyrsiflorus', 'Rhamnaceae', 'lilac', 'endemic', 'March – May', 'California lilac: powder-blue flowers that smell of honey.', false, 'plant'],
  [35, 'Yarrow', 'Achillea millefolium', 'Asteraceae', 'yarrow', 'native', 'April – September', 'Feathery leaves. Used for centuries to stop bleeding.', false, 'plant'],
  [36, 'Coast Silktassel', 'Garrya elliptica', 'Garryaceae', 'oval', 'endemic', 'December – February', 'Long silver catkins drape the branches in winter.', false, 'plant'],
  [37, 'English Ivy', 'Hedera helix', 'Araliaceae', 'maple', 'introduced', 'September – November', 'Glossy lobed vine on trunks and creek banks. Invasive; it smothers natives.', false, 'plant'],
  [38, 'Tasmanian Blue Gum', 'Eucalyptus globulus', 'Myrtaceae', 'eucalyptus', 'introduced', 'December – May', 'Peeling bark, menthol-scented sickle leaves. Fills the Eucalyptus Grove.', false, 'plant'],
  // Filed with the plants: fungi, mosses, lichens, ferns and a slime mold. `group` says what each really is.
  [39, 'Fly Agaric', 'Amanita muscaria', 'Amanitaceae', 'amanita', 'native', 'November – February', 'White-flecked red cap under pines after winter rains. Poisonous.', false, 'fungus'],
  [40, 'Death Cap', 'Amanita phalloides', 'Amanitaceae', 'deathcap', 'introduced', 'November – January', 'Olive cap, white gills, a cup at the base, under coast live oaks. Deadly: never touch or taste it.', false, 'fungus'],
  [41, 'Shaggy Mane', 'Coprinus comatus', 'Agaricaceae', 'shaggymane', 'native', 'October – January', 'Tall shaggy caps on lawns after rain, melting into black ink.', false, 'fungus'],
  [42, 'Turkey Tail', 'Trametes versicolor', 'Polyporaceae', 'turkeytail', 'native', 'All year', 'Thin banded fans stacked on dead logs.', false, 'fungus'],
  [43, 'Sulphur Shelf', 'Laetiporus gilbertsonii', 'Fomitopsidaceae', 'sulphurshelf', 'native', 'August – December', 'Orange shelves, sulphur-yellow beneath, on eucalyptus and oak trunks.', true, 'fungus'],
  [44, 'Twisted Moss', 'Syntrichia ruralis', 'Pottiaceae', 'moss', 'native', 'November – April', 'Brown and curled all summer, green within minutes of rain.', false, 'moss'],
  [45, 'Menzies’ Tree Moss', 'Leucolepis acanthoneura', 'Mniaceae', 'treemoss', 'native', 'All year in shade', 'Inch-tall palm trees carpeting damp ground under the redwoods.', false, 'moss'],
  [46, 'Lace Lichen', 'Ramalina menziesii', 'Ramalinaceae', 'lacelichen', 'native', 'All year', 'State lichen. Pale nets on oak branches mean clean air.', true, 'lichen'],
  [47, 'Elegant Sunburst Lichen', 'Rusavskia elegans', 'Teloschistaceae', 'sunburst', 'native', 'All year', 'Orange rosettes on stone walls, brightest where birds perch.', false, 'lichen'],
  [48, 'Common Greenshield', 'Flavoparmelia caperata', 'Parmeliaceae', 'greenshield', 'native', 'All year', 'Pale yellow-green rosettes on oak bark.', false, 'lichen'],
  [49, 'Western Sword Fern', 'Polystichum munitum', 'Dryopteridaceae', 'swordfern', 'native', 'June – September', 'Each leaflet has a tiny sword hilt. Fills shady creek banks.', false, 'fern'],
  [50, 'California Maidenhair', 'Adiantum jordanii', 'Pteridaceae', 'maidenhair', 'native', 'February – May', 'Fan-shaped leaflets on wiry black stems. Greens up with the rains.', false, 'fern'],
  [51, 'Scrambled Egg Slime Mold', 'Fuligo septica', 'Physaraceae', 'slimemold', 'native', 'Spring and fall, after rain', 'One giant yellow cell creeping over wet wood chips.', false, 'slimeMold'],
];

export const seedSpecies: Species[] = rows.map(
  ([number, commonName, scientificName, family, glyph, nativeStatus, blooms, fieldNote, isRare, group]) => ({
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
    group,
  }),
);

// Of the fungi, mosses, lichens and ferns (39-51), the demo user has found Turkey Tail, Twisted Moss and Elegant Sunburst Lichen.
const undiscovered = new Set([3, 5, 10, 14, 17, 21, 24, 27, 31, 32, 35, 36, 37, 39, 40, 41, 43, 45, 46, 48, 49, 50, 51]);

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

/** A plant tagged on a feed photo: species number, role, and point as fractions (0…1) of the square feed photo. */
type TagSeed = [speciesNumber: number, role: PhotoTagRole, x: number, y: number];

/** Tags with ids `<postId>-tag-<n>` and names from the catalog. Seeds whose species is not seeded are dropped. */
function seedTags(postId: string, seeds: TagSeed[]): PhotoTag[] {
  return seeds.flatMap(([number, role, x, y], index): PhotoTag[] => {
    const species = seedSpecies.find((s) => s.number === number);
    return species ? [{ id: `${postId}-tag-${index + 1}`, speciesId: species.id, name: species.commonName, role, x, y }] : [];
  });
}

/**
 * Hand-placed tags for the community photos, keyed by iNaturalist photo id. Points sit on the plant in
 * the square centre crop the feed shows. A nearby plant is tagged only when it is in focus and clearly
 * identifiable in the photo itself: redwood bark, a monkeyflower in bloom, hummingbird sage leaves. Blurred
 * backgrounds, distant tree crowns and fallen leaves never count, even when the plant is likely there.
 * Photos with nothing else identifiable tag only the subject, so they show the name tag and no sprout button.
 */
const communityPhotoTags: Record<number, TagSeed[]> = {
  // Bare buckeye on a lawn; the trees behind are dark, distant crowns.
  768041239: [[14, 'subject', 0.55, 0.6]],
  767630895: [[2, 'subject', 0.55, 0.45]],
  // Oak seedlings at the foot of a redwood, its fibrous bark sharp in the corner.
  767629407: [[3, 'subject', 0.5, 0.52], [2, 'nearby', 0.15, 0.08]],
  767629746: [[5, 'subject', 0.58, 0.5]],
  767629470: [[16, 'subject', 0.5, 0.57]],
  767629709: [[24, 'subject', 0.51, 0.57]],
  // Buckeye fruit; the canopy behind is out of focus.
  766146639: [[14, 'subject', 0.55, 0.5]],
  765462521: [[2, 'subject', 0.6, 0.42]],
  762181407: [[5, 'subject', 0.5, 0.5]],
  761836999: [[3, 'subject', 0.42, 0.45]],
  765166506: [[22, 'subject', 0.55, 0.52]],
  // Poppy on gravel next to a redbud seedling's heart-shaped leaves.
  758422633: [[27, 'subject', 0.49, 0.5], [32, 'nearby', 0.18, 0.72]],
  755539980: [[7, 'subject', 0.37, 0.45]],
  // Native garden bed: fuchsia with sticky monkeyflower growing through it.
  751542861: [[22, 'subject', 0.6, 0.58], [7, 'nearby', 0.69, 0.33]],
  // Yarrow bed with hummingbird sage's broad leaves in the corner.
  751543896: [[35, 'subject', 0.56, 0.7], [12, 'nearby', 0.24, 0.88]],
  750605428: [[8, 'subject', 0.55, 0.58]],
};

/** Today as a local ISO day, for posts taken just now. */
const today = localIsoDate(new Date());

/** The signed-in student. Swift: `User.current.handle`. */
const USER_HANDLE = 'sproutling';

const featuredPosts: Post[] = [
  {
    id: 'post-1',
    kingdom: 'plants',
    subjectHandle: 'coast_live_oak',
    subjectId: 'species-3',
    location: 'Faculty Glade',
    photo: { kind: 'asset', name: 'photoCoastLiveOak' },
    contentNotice: 'none',
    // The shrubs around the trunk can't be told apart from the oak's own foliage, so only the oak is tagged.
    tags: seedTags('post-1', [[3, 'subject', 0.52, 0.6]]),
    authorHandle: USER_HANDLE,
    observedOn: today,
    postedAgo: '2h',
    likeCount: 214,
    collectedByCount: 41,
    isLiked: false,
    isBookmarked: false,
  },
  {
    id: 'post-2',
    kingdom: 'plants',
    subjectHandle: 'california_poppy',
    subjectId: 'species-27',
    location: 'Botanical Garden',
    photo: { kind: 'asset', name: 'photoCaliforniaPoppy' },
    contentNotice: 'none',
    // Points are fractions of the square feed photo (the asset is cropped to fill it).
    // Close-up with a blurred background: only the poppy itself can be identified.
    tags: [{ id: 'post-2-tag-1', speciesId: 'species-27', name: 'California Poppy', role: 'subject', x: 0.51, y: 0.55 }],
    authorHandle: 'bearcub',
    caption: 'State flower, closes at night.',
    observedOn: today,
    postedAgo: '5h',
    likeCount: 88,
    collectedByCount: 12,
    isLiked: false,
    isBookmarked: false,
  },
];

/**
 * Real photos people took around the Bay Area (iNaturalist, Creative Commons), one post each, across every month.
 * The feed picks the ones taken in the weeks before the presented date (see `demoFeed`), so it changes through the year.
 */
const communityPlantPosts: Post[] = (() => {
  const now = new Date();
  return plantGuides
    .flatMap((guide) => guide.photos)
    .sort((a, b) => b.observedOn.localeCompare(a.observedOn))
    .flatMap((photo): Post[] => {
      const species = seedSpecies.find((s) => s.id === photo.speciesId);
      if (!species) return [];
      return [
        {
          id: `post-${photo.id}`,
          kingdom: 'plants',
          subjectHandle: speciesHandle(species),
          subjectId: species.id,
          location: shortPlace(photo.place),
          photo: photoSource(photo, 'medium'),
          contentNotice: 'none',
          tags: seedTags(`post-${photo.id}`, communityPhotoTags[photo.photoId] ?? []),
          authorHandle: photo.observerHandle,
          observedOn: photo.observedOn,
          postedAgo: timeAgo(photo.observedOn, now),
          likeCount: 12 + (photo.photoId % 180),
          collectedByCount: 3 + (photo.photoId % 37),
          isLiked: false,
          isBookmarked: false,
        },
      ];
    });
})();

/** "Liam O'Brien" → "liam_o_brien": a feed handle from an iNaturalist display name. */
function observerHandle(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'naturalist';
}

/**
 * Animal photos from iNaturalist (within 25 km of campus, Creative Commons). They carry a month but no day or place,
 * so each gets a steady day in its month and a "Near Berkeley" location.
 */
const communityAnimalPosts: Post[] = seedAnimals.flatMap((animal) =>
  animalPhotos(animal.id).map((photo): Post => {
    // iNaturalist photo ids are numbers; the team's own photos fall back to a fixed seed.
    const photoId = Number(photo.id.replace('aphoto-', '')) || 7;
    const day = String(1 + (photoId % 28)).padStart(2, '0');
    return {
      id: `post-${photo.id}`,
      kingdom: 'animals',
      subjectHandle: animal.commonName.toLowerCase().replace(/[^a-z]+/g, '_'),
      subjectId: animal.id,
      location: 'Near Berkeley',
      photo: { kind: 'remote', url: photo.mediumUrl, credit: photo.credit },
      contentNotice: photo.contentNotice,
      tags: [],
      authorHandle: observerHandle(photo.observer),
      observedOn: `${photo.month}-${day}`,
      postedAgo: '',
      likeCount: 20 + (photoId % 240),
      collectedByCount: 2 + (photoId % 29),
      isLiked: false,
      isBookmarked: false,
    };
  }),
);

export const seedPosts: Post[] = [...featuredPosts, ...communityPlantPosts, ...communityAnimalPosts];

export const currentUser: User = {
  id: `user-${USER_HANDLE}`,
  handle: USER_HANDLE,
  joined: 'Sep 2026',
  hometown: 'Berkeley, CA',
  avatarGlyph: 'oak',
};

export const USER_POST_COUNT = 7;

/**
 * The species the prototype camera "identifies", and the plant's health the classifier "reads" from the photos.
 * It comes back looking dry so the care suggestion can be demoed. NATIVE: both come from the Core ML model.
 */
export const DEMO_IDENTIFICATION: Omit<IdentificationResult, 'isNewEntry'> = {
  speciesId: 'species-14',
  confidence: 0.94,
  foundAt: 'Memorial Glade',
  careSigns: ['dry'],
};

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
  ['Sproul Plaza', 37.870273, -122.259293, 3, 'sproul_sam', '12m'],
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
  ['Haviland Hall', 37.874406, -122.261023, 18, 'mossbot', '40m'],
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
