import type { CampusEvent, EventCategory, EventHostKind, EventPhotoKind } from '../models/CampusEvent';
import { eventPhotos, type EventPhotoName } from './eventPhotoData';
import { addDays } from './calendar';

/** Swift: `EventCategory.title` */
export const eventCategoryLabels: Record<EventCategory, string> = {
  restoration: 'Restoration',
  cleanup: 'Cleanup',
  walk: 'Nature walk',
  workshop: 'Workshop',
  talk: 'Talk',
  survey: 'Survey',
};

/** Plural names for the filter chips. Swift: `EventCategory.filterTitle` */
export const eventCategoryFilterLabels: Record<EventCategory, string> = {
  restoration: 'Restoration',
  cleanup: 'Cleanups',
  walk: 'Walks',
  workshop: 'Workshops',
  talk: 'Talks',
  survey: 'Surveys',
};

export const eventCategories: EventCategory[] = ['restoration', 'cleanup', 'walk', 'workshop', 'survey', 'talk'];

/** Swift: `EventHostKind.title` */
export const eventHostKindLabels: Record<EventHostKind, string> = {
  student: 'Just me',
  club: 'A club',
  campus: 'Campus group',
};

export const eventHostKinds: EventHostKind[] = ['student', 'club', 'campus'];

/** A sample photo on a seeded event: which Commons photo, why it's there, and who added it. */
interface SeedPhoto {
  name: EventPhotoName;
  kind: EventPhotoKind;
  addedBy: string;
}

interface SeedEvent extends Omit<CampusEvent, 'id' | 'date' | 'isGoing' | 'isMine' | 'photos'> {
  /** Days from today, so the sample calendar always has something coming up. */
  dayOffset: number;
  /** Promo photos from the host; recap photos only on events that are over. */
  photos: SeedPhoto[];
}

const seeds: SeedEvent[] = [
  {
    dayOffset: -3,
    title: 'Bay laurel planting in Grinnell Natural Area',
    category: 'restoration',
    hostKind: 'club',
    hostName: 'Strawberry Creek Crew',
    startMinute: 10 * 60,
    durationMinutes: 120,
    place: 'Grinnell Natural Area, by the footbridge',
    details: 'Planted twelve young bay laurels and oaks where the ivy came out.',
    bring: null,
    goingCount: 18,
    photos: [
      { name: 'bayLaurelFlowers', kind: 'promo', addedBy: 'strawberrycreekcrew' },
      { name: 'volunteersPlantingSlope', kind: 'recap', addedBy: 'strawberrycreekcrew' },
      { name: 'volunteersPlantingHillside', kind: 'recap', addedBy: 'fernfinder' },
      { name: 'bayLaurelUnderstory', kind: 'recap', addedBy: 'mycomaya' },
      { name: 'strawberryCreekRedwoods', kind: 'recap', addedBy: 'oakleaf' },
    ],
  },
  {
    dayOffset: 0,
    title: 'Sunset bird walk on Observatory Hill',
    category: 'walk',
    hostKind: 'club',
    hostName: 'Campus Birders',
    startMinute: 15 * 60 + 30,
    durationMinutes: 90,
    place: 'Observatory Hill, top of the path from the Campanile',
    details: 'An easy loop for juncos, towhees and red-tailed hawks. Beginners welcome.',
    bring: 'Warm layer, binoculars if you have them.',
    goingCount: 14,
    photos: [
      { name: 'birdWalkGroup', kind: 'promo', addedBy: 'campusbirders' },
      { name: 'californiaTowhee', kind: 'promo', addedBy: 'campusbirders' },
    ],
  },
  {
    dayOffset: 2,
    title: 'Pull ivy along Strawberry Creek',
    category: 'restoration',
    hostKind: 'club',
    hostName: 'Strawberry Creek Crew',
    startMinute: 10 * 60,
    durationMinutes: 120,
    place: 'Grinnell Natural Area, by the footbridge',
    details: 'Clear smothering ivy from the creek bank. Gloves and tools provided.',
    bring: 'Closed-toe shoes and old clothes.',
    goingCount: 23,
    photos: [
      { name: 'strawberryCreekIvyBanks', kind: 'promo', addedBy: 'strawberrycreekcrew' },
      { name: 'pulledWeeds', kind: 'promo', addedBy: 'strawberrycreekcrew' },
    ],
  },
  {
    dayOffset: 2,
    title: 'Litter sweep after the game',
    category: 'cleanup',
    hostKind: 'campus',
    hostName: 'Grounds & Facilities',
    startMinute: 15 * 60,
    durationMinutes: 60,
    place: 'Memorial Glade, north edge',
    details: 'Teams sweep the Glade, Faculty Glade and creek path. Gear provided.',
    bring: null,
    goingCount: 9,
    photos: [
      { name: 'memorialGladeMorning', kind: 'promo', addedBy: 'calgrounds' },
      { name: 'litterPickup', kind: 'promo', addedBy: 'calgrounds' },
    ],
  },
  {
    dayOffset: 4,
    title: 'Seed saving for native wildflowers',
    category: 'workshop',
    hostKind: 'club',
    hostName: 'Campus Garden Collective',
    startMinute: 17 * 60,
    durationMinutes: 90,
    place: 'Student garden by Wurster Hall',
    details: 'Clean poppy, lupine and yarrow seed, then take a packet home.',
    bring: null,
    goingCount: 18,
    photos: [
      { name: 'lupineSeedPods', kind: 'promo', addedBy: 'gardencollective' },
      { name: 'poppySeeds', kind: 'promo', addedBy: 'gardencollective' },
    ],
  },
  {
    dayOffset: 6,
    title: 'Creek BioBlitz: log every living thing',
    category: 'survey',
    hostKind: 'student',
    hostName: '@fernfinder',
    startMinute: 9 * 60,
    durationMinutes: 180,
    place: 'Eucalyptus Grove, west entrance',
    details: 'Log every plant, bug and bird along the creek. Prize for the rarest find.',
    bring: 'A charged phone.',
    goingCount: 31,
    photos: [
      { name: 'natureChallengeCameras', kind: 'promo', addedBy: 'fernfinder' },
      { name: 'eucalyptusGroveCanopy', kind: 'promo', addedBy: 'fernfinder' },
    ],
  },
  {
    dayOffset: 9,
    title: 'Why oaks matter: a talk on Berkeley’s coast live oaks',
    category: 'talk',
    hostKind: 'campus',
    hostName: 'Botanical Garden volunteers',
    startMinute: 18 * 60,
    durationMinutes: 60,
    place: 'Valley Life Sciences Building, room 2040',
    details: 'How one oak supports hundreds of species, and where the oldest grow on campus.',
    bring: null,
    goingCount: 42,
    photos: [
      { name: 'coastLiveOak', kind: 'promo', addedBy: 'botgardenvolunteers' },
      { name: 'valleyLifeSciences', kind: 'promo', addedBy: 'botgardenvolunteers' },
    ],
  },
  {
    dayOffset: 12,
    title: 'Plant natives on the creek bank',
    category: 'restoration',
    hostKind: 'club',
    hostName: 'Strawberry Creek Crew',
    startMinute: 10 * 60,
    durationMinutes: 150,
    place: 'Grinnell Natural Area, by the footbridge',
    details: 'Sedges, snowberry and California rose go in where the ivy came out.',
    bring: 'Closed-toe shoes, a water bottle.',
    goingCount: 16,
    photos: [
      { name: 'plantingByWater', kind: 'promo', addedBy: 'strawberrycreekcrew' },
      { name: 'snowberry', kind: 'promo', addedBy: 'strawberrycreekcrew' },
    ],
  },
  {
    dayOffset: 16,
    title: 'First rains mushroom walk',
    category: 'walk',
    hostKind: 'student',
    hostName: '@mycomaya',
    startMinute: 11 * 60,
    durationMinutes: 90,
    place: 'Eucalyptus Grove, west entrance',
    details: 'Spot and photograph fungi after the first big storms.',
    bring: null,
    goingCount: 7,
    photos: [
      { name: 'honeyMushrooms', kind: 'promo', addedBy: 'mycomaya' },
      { name: 'eucalyptusGroveTrunk', kind: 'promo', addedBy: 'mycomaya' },
    ],
  },
  {
    dayOffset: 21,
    title: 'Creek cleanup and water sampling',
    category: 'cleanup',
    hostKind: 'club',
    hostName: 'Strawberry Creek Crew',
    startMinute: 9 * 60 + 30,
    durationMinutes: 120,
    place: 'Strawberry Creek at the Life Sciences Addition',
    details: 'Half clears trash from the creek, half tests the water.',
    bring: 'Rain boots if you have them.',
    goingCount: 12,
    photos: [
      { name: 'strawberryCreekPool', kind: 'promo', addedBy: 'strawberrycreekcrew' },
      { name: 'streamSampling', kind: 'promo', addedBy: 'strawberrycreekcrew' },
    ],
  },
  {
    dayOffset: 27,
    title: 'Pruning workshop for campus volunteers',
    category: 'workshop',
    hostKind: 'campus',
    hostName: 'Grounds & Facilities',
    startMinute: 13 * 60,
    durationMinutes: 120,
    place: 'Grounds yard, Oxford Street entrance',
    details: 'Learn winter pruning, then shape the young redbuds by West Circle.',
    bring: null,
    goingCount: 10,
    photos: [
      { name: 'pruningShrub', kind: 'promo', addedBy: 'calgrounds' },
      { name: 'westernRedbud', kind: 'promo', addedBy: 'calgrounds' },
    ],
  },
];

/** An upcoming sample the student already said they're going to, so My Fawns' Events tab has something coming up. */
const GOING_SAMPLE_TITLE = 'Creek cleanup and water sampling';

/** Sample events laid out around `today`. Native: fetched from the backend's shared campus calendar. */
export function seedEvents(today: string): CampusEvent[] {
  return seeds.map(({ dayOffset, photos, ...seed }, index) => ({
    ...seed,
    id: `event-${index + 1}`,
    date: addDays(today, dayOffset),
    // The past sample is one the student went to, so they can add photos from it; one upcoming one is already on their list.
    isGoing: dayOffset < 0 || seed.title === GOING_SAMPLE_TITLE,
    isMine: false,
    photos: photos.map(({ name, kind, addedBy }, photoIndex) => ({
      id: `event-${index + 1}-photo-${photoIndex + 1}`,
      url: eventPhotos[name].url,
      kind,
      addedBy,
      credit: eventPhotos[name].credit,
    })),
  }));
}
