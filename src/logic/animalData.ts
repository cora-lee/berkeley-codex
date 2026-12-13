import type { Animal, AnimalEntry, AnimalSighting } from '../models/Animal';

/** Animals in the full campus catalog (plants: CATALOG_TOTAL). */
export const ANIMAL_CATALOG_TOTAL = 62;

/** Animals seen on and around the UC Berkeley campus. Names and status from common field guides. */
export const seedAnimals: Animal[] = [
  { id: 'animal-1', number: 1, commonName: 'Raccoon', scientificName: 'Procyon lotor', nativeStatus: 'native', fieldNote: 'Out at dusk along Strawberry Creek. Clever hands, masked face.', glyph: 'raccoon', isRare: false },
  { id: 'animal-2', number: 2, commonName: 'Eastern Fox Squirrel', scientificName: 'Sciurus niger', nativeStatus: 'introduced', fieldNote: 'The orange-bellied squirrel that runs campus. Brought west in the 1900s.', glyph: 'squirrel', isRare: false },
  { id: 'animal-3', number: 3, commonName: 'Western Gray Squirrel', scientificName: 'Sciurus griseus', nativeStatus: 'native', fieldNote: 'Silver-gray with a bushy white-edged tail. Shyer than the fox squirrel.', glyph: 'graysquirrel', isRare: true },
  { id: 'animal-4', number: 4, commonName: 'American Crow', scientificName: 'Corvus brachyrhynchos', nativeStatus: 'native', fieldNote: 'Gathers in big evening roosts. Remembers faces.', glyph: 'crow', isRare: false },
  { id: 'animal-5', number: 5, commonName: "Steller's Jay", scientificName: 'Cyanocitta stelleri', nativeStatus: 'native', fieldNote: 'Crested and deep blue. Loud in the oak woodland.', glyph: 'stellersjay', isRare: false },
  { id: 'animal-6', number: 6, commonName: 'California Scrub-Jay', scientificName: 'Aphelocoma californica', nativeStatus: 'native', fieldNote: 'Buries acorns, then forgets some, planting new oaks.', glyph: 'scrubjay', isRare: false },
  { id: 'animal-7', number: 7, commonName: 'Wild Turkey', scientificName: 'Meleagris gallopavo', nativeStatus: 'introduced', fieldNote: 'Released in California for hunting. Now struts across the hills.', glyph: 'turkey', isRare: false },
  { id: 'animal-8', number: 8, commonName: 'Mallard', scientificName: 'Anas platyrhynchos', nativeStatus: 'native', fieldNote: 'Paddles the slow pools of the creek.', glyph: 'mallard', isRare: false },
  { id: 'animal-9', number: 9, commonName: 'Black-tailed Deer', scientificName: 'Odocoileus hemionus columbianus', nativeStatus: 'native', fieldNote: 'Comes down from the hills at dawn, mostly near the upper campus.', glyph: 'deer', isRare: true },
  { id: 'animal-10', number: 10, commonName: 'Western Fence Lizard', scientificName: 'Sceloporus occidentalis', nativeStatus: 'native', fieldNote: 'Blue-bellied, doing push-ups on sunny walls.', glyph: 'fencelizard', isRare: false },
  { id: 'animal-11', number: 11, commonName: "Anna's Hummingbird", scientificName: 'Calypte anna', nativeStatus: 'native', fieldNote: 'Stays all winter. The male flashes a rose-red throat.', glyph: 'hummingbird', isRare: false },
  { id: 'animal-12', number: 12, commonName: 'Dark-eyed Junco', scientificName: 'Junco hyemalis', nativeStatus: 'native', fieldNote: 'Hops under shrubs, flashing white tail feathers.', glyph: 'junco', isRare: false },
  { id: 'animal-13', number: 13, commonName: 'Virginia Opossum', scientificName: 'Didelphis virginiana', nativeStatus: 'introduced', fieldNote: 'The only marsupial north of Mexico. Night shift only.', glyph: 'opossum', isRare: false },
  { id: 'animal-14', number: 14, commonName: 'Great Horned Owl', scientificName: 'Bubo virginianus', nativeStatus: 'native', fieldNote: 'Listen for deep hoots in the eucalyptus at night.', glyph: 'owl', isRare: true },
  { id: 'animal-15', number: 15, commonName: 'Red-tailed Hawk', scientificName: 'Buteo jamaicensis', nativeStatus: 'native', fieldNote: 'Circles over the stadium on warm air.', glyph: 'redtailedhawk', isRare: false },
  { id: 'animal-16', number: 16, commonName: 'Coyote', scientificName: 'Canis latrans', nativeStatus: 'native', fieldNote: 'Seen at the edge of the hills, early morning.', glyph: 'coyote', isRare: true },
  { id: 'animal-17', number: 17, commonName: 'Banana Slug', scientificName: 'Ariolimax', nativeStatus: 'native', fieldNote: 'Bright yellow on wet redwood duff.', glyph: 'bananaslug', isRare: false },
  { id: 'animal-18', number: 18, commonName: 'California Towhee', scientificName: 'Melozone crissalis', nativeStatus: 'native', fieldNote: 'Plain brown, rust under the tail. Scratches leaf litter.', glyph: 'towhee', isRare: false },
  { id: 'animal-19', number: 19, commonName: 'Western Bluebird', scientificName: 'Sialia mexicana', nativeStatus: 'native', fieldNote: 'Blue back, rusty chest. Perches on low branches in open lawns.', glyph: 'bluebird', isRare: false },
  { id: 'animal-20', number: 20, commonName: 'Striped Skunk', scientificName: 'Mephitis mephitis', nativeStatus: 'native', fieldNote: 'Digs for grubs in lawns at night. Give it room.', glyph: 'skunk', isRare: false },
  { id: 'animal-21', number: 21, commonName: 'Mourning Dove', scientificName: 'Zenaida macroura', nativeStatus: 'native', fieldNote: 'Soft cooing call, whistling wings on takeoff.', glyph: 'dove', isRare: false },
  { id: 'animal-22', number: 22, commonName: 'Pacific Chorus Frog', scientificName: 'Pseudacris regilla', nativeStatus: 'native', fieldNote: 'Loud "ribbit" after rain near the creek.', glyph: 'chorusfrog', isRare: false },
  { id: 'animal-23', number: 23, commonName: 'Bushtit', scientificName: 'Psaltriparus minimus', nativeStatus: 'native', fieldNote: 'Tiny gray birds moving through shrubs in chattering flocks.', glyph: 'bushtit', isRare: false },
  { id: 'animal-24', number: 24, commonName: 'Monarch Butterfly', scientificName: 'Danaus plexippus', nativeStatus: 'native', fieldNote: 'Passes through in fall on the way to coastal groves.', glyph: 'monarch', isRare: true },
  { id: 'animal-25', number: 25, commonName: 'Western Screech-Owl', scientificName: 'Megascops kennicottii', nativeStatus: 'native', fieldNote: 'A small owl that trills at night from oak cavities.', glyph: 'screechowl', isRare: true },
  { id: 'animal-26', number: 26, commonName: "Cooper's Hawk", scientificName: 'Accipiter cooperii', nativeStatus: 'native', fieldNote: 'Darts between trees chasing songbirds.', glyph: 'coopershawk', isRare: false },
  { id: 'animal-27', number: 27, commonName: 'Black Phoebe', scientificName: 'Sayornis nigricans', nativeStatus: 'native', fieldNote: 'Flicks its tail by the creek, catching insects.', glyph: 'phoebe', isRare: false },
  { id: 'animal-28', number: 28, commonName: 'Acorn Woodpecker', scientificName: 'Melanerpes formicivorus', nativeStatus: 'native', fieldNote: 'Stores acorns in holes drilled into one tree.', glyph: 'acornwoodpecker', isRare: true },
  { id: 'animal-29', number: 29, commonName: 'Oak Titmouse', scientificName: 'Baeolophus inornatus', nativeStatus: 'native', fieldNote: 'Plain gray with a small crest. Lives in the oaks.', glyph: 'titmouse', isRare: false },
  { id: 'animal-30', number: 30, commonName: 'Lesser Goldfinch', scientificName: 'Spinus psaltria', nativeStatus: 'native', fieldNote: 'Small yellow finch on seed heads in late summer.', glyph: 'goldfinch', isRare: false },
  { id: 'animal-31', number: 31, commonName: 'European Starling', scientificName: 'Sturnus vulgaris', nativeStatus: 'introduced', fieldNote: 'Glossy and noisy. Released in New York in 1890.', glyph: 'starling', isRare: false },
  { id: 'animal-32', number: 32, commonName: 'House Sparrow', scientificName: 'Passer domesticus', nativeStatus: 'introduced', fieldNote: 'Hangs around cafes and building ledges.', glyph: 'sparrow', isRare: false },
  { id: 'animal-33', number: 33, commonName: 'Rock Pigeon', scientificName: 'Columba livia', nativeStatus: 'introduced', fieldNote: 'Every plaza has a flock.', glyph: 'pigeon', isRare: false },
  { id: 'animal-34', number: 34, commonName: 'Alligator Lizard', scientificName: 'Elgaria multicarinata', nativeStatus: 'native', fieldNote: 'Long body, slow walk. Hides under logs.', glyph: 'alligatorlizard', isRare: false },
  { id: 'animal-35', number: 35, commonName: 'Western Honey Bee', scientificName: 'Apis mellifera', nativeStatus: 'introduced', fieldNote: 'Works the lavender and rosemary beds.', glyph: 'honeybee', isRare: false },
  { id: 'animal-36', number: 36, commonName: 'Brush Rabbit', scientificName: 'Sylvilagus bachmani', nativeStatus: 'native', fieldNote: 'Stays near thick brush on the hill edge.', glyph: 'brushrabbit', isRare: true },
  // Cal's mascot, filed with the wildlife. Named for the California grizzly on the state flag, gone from the wild since the 1920s.
  { id: 'animal-37', number: 37, commonName: 'Oski', scientificName: 'Ursus arctos californicus (mascot)', nativeStatus: 'endemic', fieldNote: 'Cal’s golden bear since 1941. Big grin, gold sweater. Turns up at games, rallies and Sproul Plaza.', glyph: 'bear', isRare: true },
];

const found: Record<number, { at: string; on: string }> = {
  1: { at: 'Strawberry Creek', on: 'Nov 02' },
  2: { at: 'Memorial Glade', on: 'Sep 12' },
  4: { at: 'Sather Tower', on: 'Sep 20' },
  7: { at: 'Grinnell Natural Area', on: 'Oct 05' },
  9: { at: 'Upper Hearst', on: 'Oct 18' },
  11: { at: "Women's Faculty Club", on: 'Oct 22' },
  14: { at: 'Eucalyptus Grove', on: 'Nov 10' },
  20: { at: 'Faculty Glade', on: 'Nov 24' },
  37: { at: 'Sproul Plaza', on: 'Sep 05' },
};

export const seedAnimalCodex: AnimalEntry[] = seedAnimals.map((animal) => {
  const f = found[animal.number];
  return f
    ? { id: `aentry-${animal.number}`, animalId: animal.id, status: 'collected', foundAt: f.at, foundOn: f.on }
    : { id: `aentry-${animal.number}`, animalId: animal.id, status: 'undiscovered' };
});

type SightingRow = [animalNumber: number, place: string, latitude: number, longitude: number, spottedBy: string, spottedAgo: string];

const sightingRows: SightingRow[] = [
  [1, 'Strawberry Creek', 37.87016, -122.26048, 'creekside_jo', '1h'],
  [2, 'Memorial Glade', 37.87332, -122.25862, 'glade_walker', '5m'],
  [4, 'Sather Tower', 37.87204, -122.25776, 'bearcub', '30m'],
  [7, 'Grinnell Natural Area', 37.87098, -122.26352, 'redwood_rae', '2h'],
  [9, 'Hearst Mining Circle', 37.87472, -122.25602, 'sproul_sam', '1d'],
  [11, "Women's Faculty Club", 37.87222, -122.25468, 'pollinator_pat', '20m'],
  [14, 'Eucalyptus Grove', 37.87118, -122.26478, 'fogcatcher', '3h'],
  [20, 'Faculty Glade', 37.87118, -122.25702, 'acorn_annie', '8h'],
  [3, 'Haviland Hall', 37.87418, -122.26148, 'mossbot', '40m'],
  [5, 'Mulford Hall', 37.87248, -122.26382, 'leafpeeper', '2h'],
  [8, 'Strawberry Creek', 37.87004, -122.26182, 'strawberry_kat', '15m'],
  [16, 'Edwards Stadium', 37.86932, -122.26382, 'golden_bear', '1d'],
  // Earlier sightings of the same animals, so a profile can show where each one has moved.
  [1, 'Valley Life Sciences', 37.871376, -122.261114, 'glade_walker', '6h'],
  [1, 'Faculty Glade', 37.870689, -122.257154, 'leafpeeper', '1d'],
  [2, 'Faculty Glade', 37.87191, -122.256664, 'cal_botany', '3h'],
  [2, 'Sather Tower', 37.871656, -122.257916, 'bearcub', '1d'],
  [4, 'Sproul Plaza', 37.870273, -122.259293, 'sproul_sam', '4h'],
  [4, 'Memorial Glade', 37.872859, -122.260454, 'glade_walker', '2d'],
  [7, 'Eucalyptus Grove', 37.870969, -122.264528, 'fogcatcher', '1d'],
  [7, 'Edwards Stadium', 37.869594, -122.264016, 'cal_botany', '3d'],
  [9, 'Haviland Hall', 37.874406, -122.261023, 'mossbot', '3d'],
  [9, "Women's Faculty Club", 37.871665, -122.255401, 'creekside_jo', '1w'],
  [11, 'Faculty Glade', 37.87143, -122.256414, 'acorn_annie', '2h'],
  [11, "Women's Faculty Club", 37.872353, -122.254821, 'fogcatcher', '1d'],
  [14, 'Mulford Hall', 37.872145, -122.26578, 'redwood_rae', '1d'],
  [14, 'Eucalyptus Grove', 37.87153, -122.264323, 'creekside_jo', '4d'],
  [20, 'Memorial Glade', 37.87285, -122.258519, 'mossbot', '2d'],
  [20, 'Faculty Glade', 37.870689, -122.257154, 'glade_walker', '5d'],
  [3, 'Valley Life Sciences', 37.871376, -122.261114, 'golden_bear', '5h'],
  [5, 'Eucalyptus Grove', 37.871304, -122.263663, 'sather_steps', '1d'],
  [8, 'Strawberry Creek', 37.870381, -122.261774, 'sather_steps', '3h'],
  [16, 'Edwards Stadium', 37.869034, -122.264607, 'leafpeeper', '4d'],
  [37, 'Sproul Plaza', 37.870273, -122.259293, 'bearcub', '25m'],
  [37, 'Sather Tower', 37.87204, -122.25776, 'golden_bear', '1d'],
  [37, 'Memorial Glade', 37.87332, -122.25862, 'glade_walker', '4d'],
];

/** Every animal sighting, several per animal. The Map tab shows only each animal's latest (`latestPerAnimal`). */
export const seedAnimalSightings: AnimalSighting[] = sightingRows.map(([number, place, latitude, longitude, spottedBy, spottedAgo], index) => ({
  id: `asighting-${index + 1}`,
  animalId: `animal-${number}`,
  place,
  coordinate: { latitude, longitude },
  spottedBy,
  spottedAgo,
}));
