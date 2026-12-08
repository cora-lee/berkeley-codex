import type { ContentNotice } from '../models/ContentNotice';


// Research-grade iNaturalist observations within 25 km of campus, most-faved first, Creative Commons only.
// Pulled once from the iNaturalist API (Dec 2026). Swift: bundled JSON decoded into `[AnimalPhoto]`.
type Row = [photoId: number, ext: 'jpg' | 'jpeg' | 'png', observer: string, license: 'CC BY' | 'CC BY-NC', month: string];

const rows: Record<string, Row[]> = {
  'animal-1': [
    [112277830, 'jpeg', "Rudyard", 'CC BY', '2019-10'],
    [531021968, 'jpg', "fathertoba", 'CC BY-NC', '2025-07'],
    [96565459, 'jpg', "Nathanael Aff", 'CC BY-NC', '2020-09'],
    [457580325, 'jpg', "cjmatheson", 'CC BY-NC', '2024-12'],
    [719494953, 'jpg', "parkerwilkerson", 'CC BY-NC', '2026-08'],
    [456682554, 'jpeg', "Florian Olivier", 'CC BY-NC', '2018-10'],
    [2876837, 'jpg', "Liam O'Brien", 'CC BY-NC', '2016-01'],
    [107626872, 'jpg', "Rudyard", 'CC BY', '2020-12'],
    [318745060, 'jpeg', "Alex Handler", 'CC BY-NC', '2023-09'],
    [574271029, 'jpg', "Erik de Kok", 'CC BY-NC', '2020-08'],
    [440810721, 'jpeg', "Cricket Raspet", 'CC BY', '2024-10'],
    [580353730, 'jpg', "Kat Lim", 'CC BY', '2025-10'],
    [11319865, 'jpeg', "Damon Tighe", 'CC BY-NC', '2017-10'],
    [504070932, 'jpeg', "Dani Montijo", 'CC BY-NC', '2024-09'],
    [12068818, 'jpg', "morganfbs", 'CC BY-NC', '2017-11'],
  ],
  'animal-2': [
    [250530724, 'jpeg', "P Holroyd", 'CC BY', '2023-01'],
    [452576903, 'jpg', "eleggua", 'CC BY-NC', '2024-11'],
    [190630856, 'jpg', "Yifei Xu", 'CC BY-NC', '2022-04'],
    [352765108, 'jpeg', "Jorge A. Pérez Torres", 'CC BY-NC', '2023-12'],
    [519523526, 'jpg', "Steve Bonn", 'CC BY-NC', '2025-06'],
    [347117095, 'jpg', "yaktilhinilhmono", 'CC BY-NC', '2023-08'],
    [425962957, 'jpg', "Tony Iwane", 'CC BY-NC', '2024-08'],
    [382720823, 'jpg', "Spike Pike", 'CC BY-NC', '2024-05'],
    [165742132, 'jpg', "samzanita", 'CC BY-NC', '2021-10'],
    [49220808, 'jpg', "apal", 'CC BY-NC', '2019-06'],
    [625562930, 'jpg', "Torin Johnson", 'CC BY-NC', '2026-02'],
    [595704379, 'jpg', "P Holroyd", 'CC BY', '2025-11'],
    [162502557, 'jpg', "noodle_bro", 'CC BY-NC', '2021-10'],
    [761307255, 'jpg', "Ben", 'CC BY-NC', '2026-11'],
  ],
  'animal-3': [
    [144493390, 'jpg', "ruram11", 'CC BY-NC', '2021-07'],
    [612879669, 'jpg', "Marisol Villarreal", 'CC BY-NC', '2026-02'],
    [192059183, 'jpg', "Dutza K.", 'CC BY', '2022-04'],
    [756114880, 'jpg', "James Levinski", 'CC BY-NC', '2026-10'],
    [610444411, 'jpg', "Andrew Lie", 'CC BY', '2026-01'],
    [148611649, 'jpg', "samzanita", 'CC BY-NC', '2021-07'],
    [6299451, 'jpg', "Tom Brookshire", 'CC BY-NC', '2017-02'],
    [676099250, 'jpg', "josharmo", 'CC BY-NC', '2026-06'],
    [385190599, 'jpg', "fuzzy little duckling", 'CC BY-NC', '2024-04'],
    [104838223, 'jpg', "Scott Loarie", 'CC BY-NC', '2020-11'],
    [247033796, 'jpeg', "georgiagibbs", 'CC BY-NC', '2022-12'],
    [575474547, 'jpg', "quickmoose", 'CC BY-NC', '2025-10'],
    [165026735, 'jpeg', "Krissa Klein", 'CC BY-NC', '2021-10'],
  ],
  'animal-4': [
    [672081924, 'jpg', "eleggua", 'CC BY-NC', '2026-06'],
    [57269247, 'jpg', "Tony Iwane", 'CC BY-NC', '2019-11'],
    [690955668, 'jpg', "Otto Wong", 'CC BY-NC', '2026-07'],
    [691217942, 'jpg', "Matee Manakitivipart", 'CC BY-NC', '2026-07'],
    [240704264, 'jpeg', "Andrea Wuenschel", 'CC BY-NC', '2022-10'],
    [333464816, 'jpg', "lscarpa", 'CC BY-NC', '2023-11'],
    [690416831, 'jpg', "Luxy", 'CC BY-NC', '2026-07'],
    [123961999, 'jpg', "Nathanael Aff", 'CC BY-NC', '2021-04'],
    [122882103, 'jpg', "Nathanael Aff", 'CC BY-NC', '2021-04'],
    [187834612, 'jpeg', "P Holroyd", 'CC BY', '2022-04'],
    [141955110, 'jpeg', "jcortz3", 'CC BY-NC', '2021-07'],
    [114692326, 'jpg', "Cricket Raspet", 'CC BY', '2021-03'],
    [75967390, 'jpg', "Alexis Babayan", 'CC BY-NC', '2020-05'],
    [429229839, 'jpg', "Tony Iwane", 'CC BY-NC', '2024-09'],
    [608285023, 'jpg', "Joseph Ramos", 'CC BY-NC', '2026-01'],
  ],
  'animal-5': [
    [289178714, 'jpg', "Rajan Rao", 'CC BY', '2020-02'],
    [583037934, 'jpg', "clrlh", 'CC BY-NC', '2019-05'],
    [296820994, 'jpg', "mayor_of_taco_town", 'CC BY-NC', '2023-07'],
    [537251455, 'jpg', "Irina Mitine", 'CC BY', '2025-07'],
    [568451723, 'jpg', "renateelster", 'CC BY-NC', '2025-07'],
    [472409620, 'jpeg', "xaispace", 'CC BY-NC', '2025-02'],
    [730640771, 'jpg', "kevinhintsa", 'CC BY-NC', '2026-09'],
    [284725504, 'jpeg', "Mike G. Rutherford", 'CC BY-NC', '2023-05'],
    [176490401, 'jpg', "Nancy Palmer", 'CC BY-NC', '2018-03'],
    [260653228, 'jpg', "Abbas Razaghpanah", 'CC BY-NC', '2023-03'],
    [168427292, 'jpeg', "Rupert Clayton", 'CC BY', '2021-11'],
    [540667288, 'jpg', "Tianai Fang", 'CC BY-NC', '2025-07'],
    [1603970, 'jpg', "AJ Wacaser", 'CC BY', '2015-03'],
    [60382709, 'jpeg', "Krissa Klein", 'CC BY-NC', '2020-01'],
    [449013848, 'jpeg', "Gregory Luckert", 'CC BY-NC', '2024-08'],
  ],
  'animal-7': [
    [110731312, 'jpeg', "Dario Taraborelli", 'CC BY-NC', '2021-01'],
    [152048959, 'jpg', "Philip Freeman", 'CC BY-NC', '2021-08'],
    [143319437, 'jpg', "Janna", 'CC BY-NC', '2021-07'],
    [415180378, 'jpeg', "DJ", 'CC BY-NC', '2024-08'],
    [74734832, 'jpg', "ellbeepboopbeep", 'CC BY-NC', '2020-05'],
    [246197944, 'jpg', "hellbendersrock", 'CC BY-NC', '2020-07'],
    [116719720, 'jpg', "Tony Iwane", 'CC BY-NC', '2021-03'],
    [614085498, 'jpg', "Stephen Shankland", 'CC BY-NC', '2026-02'],
    [476834082, 'jpg', "eyespy2k", 'CC BY-NC', '2025-03'],
    [194233767, 'jpg', "pgwerner", 'CC BY-NC', '2022-05'],
    [490803755, 'jpg', "Mayra Athena K", 'CC BY-NC', '2024-10'],
    [459344151, 'jpg', "Michael Warner", 'CC BY', '2024-12'],
    [206417090, 'jpg', "nicnicnic", 'CC BY-NC', '2022-06'],
    [40022599, 'jpeg', "Tom Fazekas", 'CC BY', '2019-05'],
    [45026071, 'jpeg', "Franco Folini", 'CC BY', '2019-07'],
  ],
  'animal-8': [
    [611797401, 'jpg', "Keelan Johnson", 'CC BY-NC', '2026-01'],
    [441914849, 'jpg', "Claude Lyneis", 'CC BY-NC', '2024-10'],
    [520966647, 'jpg', "Torin Johnson", 'CC BY-NC', '2025-06'],
    [2935886, 'jpg', "Tony Iwane", 'CC BY-NC', '2016-01'],
    [127922584, 'jpg', "Rosemary Howley", 'CC BY-NC', '2021-05'],
    [126717610, 'jpeg', "Zoë Ferraris", 'CC BY-NC', '2021-05'],
    [350585604, 'jpeg', "Zoë Ferraris", 'CC BY-NC', '2024-02'],
    [761307201, 'jpg', "Ben", 'CC BY-NC', '2026-11'],
    [120336031, 'jpg', "icarus-_-skies", 'CC BY-NC', '2021-04'],
    [388424651, 'jpg', "plantsanimals123ml", 'CC BY-NC', '2024-04'],
    [185248473, 'jpg', "joyceonholly", 'CC BY-NC', '2022-03'],
    [499672255, 'jpg', "eleggua", 'CC BY-NC', '2025-04'],
    [466479377, 'jpg', "Irina Mitine", 'CC BY', '2024-12'],
    [147685165, 'jpg', "Alok Singhal", 'CC BY-NC', '2021-07'],
  ],
  'animal-9': [
    [20800235, 'jpeg', "Heather", 'CC BY-NC', '2018-07'],
    [741800768, 'jpg', "Paul Barnett", 'CC BY-NC', '2026-09'],
    [178660944, 'jpg', "Rachelle Darwis", 'CC BY-NC', '2022-02'],
    [188137865, 'jpg', "Jonah Benningfield", 'CC BY-NC', '2022-04'],
    [171503742, 'jpeg', "drea_mc", 'CC BY-NC', '2016-05'],
    [390193179, 'jpeg', "Eric Cameron", 'CC BY-NC', '2024-06'],
    [12386132, 'jpg', "alexander_wisotsky", 'CC BY-NC', '2017-12'],
    [586894796, 'jpg', "gnarlyshields", 'CC BY-NC', '2025-10'],
    [458799802, 'jpeg', "Rupert Clayton", 'CC BY', '2024-12'],
    [494604374, 'jpeg', "yongestation", 'CC BY', '2025-04'],
    [675541059, 'jpg', "Beth Wurzburg", 'CC BY-NC', '2026-06'],
    [168446626, 'jpg', "drewmc20", 'CC BY-NC', '2015-02'],
    [81330275, 'jpg', "gabrielmw", 'CC BY-NC', '2020-06'],
    [8978321, 'jpg', "wkord", 'CC BY-NC', '2017-07'],
    [626188478, 'jpg', "Larke E Reeber", 'CC BY-NC', '2025-09'],
  ],
  'animal-11': [
    [448450499, 'jpeg', "Rudyard", 'CC BY', '2024-11'],
    [117315866, 'jpeg', "Dario Taraborelli", 'CC BY-NC', '2021-03'],
    [599945280, 'jpg', "Dario Taraborelli", 'CC BY-NC', '2025-12'],
    [55847594, 'jpg', "Claude Lyneis", 'CC BY-NC', '2019-11'],
    [260099769, 'jpeg', "Ethan", 'CC BY-NC', '2023-03'],
    [178268487, 'jpg', "Donna Pomeroy", 'CC BY-NC', '2022-02'],
    [2717049, 'jpg', "Liam O'Brien", 'CC BY-NC', '2015-11'],
    [749371039, 'jpg', "Brooke J.", 'CC BY', '2026-10'],
    [494355439, 'jpeg', "Eric Cameron", 'CC BY-NC', '2025-04'],
    [360206091, 'jpg', "Cat Chang", 'CC BY-NC', '2024-03'],
    [42453462, 'jpg', "Claude Lyneis", 'CC BY-NC', '2019-06'],
    [349373910, 'jpg', "doughenderson11", 'CC BY-NC', '2024-02'],
    [179040708, 'jpg', "Jonathan Eisen", 'CC BY', '2022-02'],
    [452908063, 'jpg', "cjmatheson", 'CC BY-NC', '2024-11'],
  ],
  'animal-14': [
    [408807127, 'jpg', "Michael Warner", 'CC BY', '2024-07'],
    [427724222, 'jpg', "Michael Warner", 'CC BY', '2024-09'],
    [466775324, 'jpg', "John Murnane", 'CC BY-NC', '2025-01'],
    [119330691, 'jpeg', "Dario Taraborelli", 'CC BY-NC', '2021-04'],
    [189233200, 'jpeg', "Stephen Riffle", 'CC BY-NC', '2022-04'],
    [133504079, 'jpeg', "Zoë Ferraris", 'CC BY-NC', '2021-06'],
    [44879969, 'jpeg', "Chris Evers", 'CC BY-NC', '2019-07'],
    [115004299, 'jpeg', "Cat Chang", 'CC BY-NC', '2021-03'],
    [378789032, 'jpeg', "beastsofthebayarea", 'CC BY-NC', '2024-05'],
    [197486161, 'jpeg', "gdeantoni", 'CC BY-NC', '2022-05'],
    [349959236, 'jpeg', "Zoë Ferraris", 'CC BY-NC', '2024-02'],
    [70482579, 'jpg', "Alexis Babayan", 'CC BY-NC', '2020-04'],
    [336582463, 'jpg', "mysticalpetrichor", 'CC BY-NC', '2023-11'],
    [355795921, 'jpeg', "beastsofthebayarea", 'CC BY-NC', '2024-03'],
    [723875192, 'jpg', "anncolier", 'CC BY-NC', '2026-08'],
  ],
  'animal-16': [
    [63301364, 'jpg', "Nathanael Aff", 'CC BY-NC', '2020-03'],
    [500832122, 'jpeg', "beastsofthebayarea", 'CC BY-NC', '2025-05'],
    [96552123, 'jpeg', "Kevin Liberg", 'CC BY-NC', '2020-09'],
    [228578274, 'jpeg', "Dario Taraborelli", 'CC BY-NC', '2022-09'],
    [111953, 'jpg', "Franco Folini", 'CC BY', '2012-05'],
    [138643298, 'jpg', "Nancy Palmer", 'CC BY-NC', '2021-06'],
    [457023704, 'jpeg', "presidiogolf-super", 'CC BY-NC', '2024-12'],
    [492573284, 'jpg', "richardcgomez", 'CC BY-NC', '2025-04'],
    [127857255, 'jpg', "sophiabenzoni", 'CC BY-NC', '2021-04'],
    [56504381, 'jpg', "eehelton", 'CC BY-NC', '2019-11'],
    [234119008, 'jpeg', "Heather C Liston", 'CC BY-NC', '2022-09'],
    [338603886, 'jpg', "Sally Anderson", 'CC BY-NC', '2023-11'],
    [169467797, 'jpg', "gdeantoni", 'CC BY-NC', '2021-11'],
    [166052861, 'png', "bombusvos", 'CC BY-NC', '2021-10'],
    [234119456, 'jpg', "Heather C Liston", 'CC BY-NC', '2020-06'],
  ],
  'animal-20': [
    [2076866, 'jpg', "Scott Loarie", 'CC BY-NC', '2015-07'],
    [730668608, 'jpg', "David M Robinson", 'CC BY-NC', '2026-09'],
    [54439801, 'jpeg', "Rebecca Tarvin", 'CC BY-NC', '2019-10'],
    [699377633, 'jpg', "arboo", 'CC BY-NC', '2026-07'],
    [711954107, 'jpg', "wildcatdogs", 'CC BY-NC', '2026-08'],
    [18954514, 'jpeg', "Chris Evers", 'CC BY-NC', '2018-06'],
    [7037696, 'jpg', "Lee", 'CC BY-NC', '2015-04'],
    [91198302, 'jpeg', "Chris Evers", 'CC BY-NC', '2020-08'],
    [484496741, 'jpeg', "P Holroyd", 'CC BY', '2025-04'],
    [99747089, 'jpg', "Natalie Downe", 'CC BY-NC', '2020-10'],
    [42248876, 'jpg', "Hydrocycler (Elizabeth Dougherty)", 'CC BY', '2019-06'],
    [381723754, 'jpg', "Haley Ramstorf", 'CC BY-NC', '2024-05'],
    [461506159, 'jpeg', "citysalamanders", 'CC BY-NC', '2025-01'],
    [9680384, 'jpg', "Damon Tighe", 'CC BY-NC', '2017-08'],
    [494980735, 'jpg', "Erin Nichole Handy", 'CC BY-NC', '2025-04'],
  ],
};

/**
 * Photos in the pools above that show something graphic, checked by eye. They stay in the pool (they are real
 * observations) but are covered in the feed and grid, and never used as an animal's avatar, pin or season photo.
 * Native: the backend stores the notice with the photo; see `SensitiveContentAnalysis` in NATIVE_TODO.md.
 */
const contentNotices: Record<number, ContentNotice> = {
  // Coyote feeding on a kill on a lawn.
  457023704: 'predation',
};

/** Swift: `struct AnimalPhoto: Identifiable`. */
export interface AnimalPhoto {
  id: string;
  /** "small" for grid and avatar, "medium" for cards. */
  smallUrl: string;
  mediumUrl: string;
  credit: string;
  /** The iNaturalist observer's display name, e.g. "Liam O'Brien". */
  observer: string;
  /** "2024-10" */
  month: string;
  contentNotice: ContentNotice;
}

/** Photos the team supplied rather than iNaturalist: Oski, Cal's mascot. */
const teamPhotos: Record<string, AnimalPhoto[]> = {
  'animal-37': [
    {
      id: 'aphoto-oski',
      smallUrl: `${import.meta.env.BASE_URL}assets/photo-oski.jpg`,
      mediumUrl: `${import.meta.env.BASE_URL}assets/photo-oski.jpg`,
      credit: 'Photo supplied by the Fawn team',
      observer: 'Fawn team',
      month: '2026-09',
      contentNotice: 'none',
    },
  ],
};

export function animalPhotos(animalId: string): AnimalPhoto[] {
  return [...(teamPhotos[animalId] ?? []), ...iNaturalistPhotos(animalId)];
}

/** Photos that can stand for the animal on their own (avatar, map pin, season circle): none that are covered. */
export function coverableAnimalPhotos(animalId: string): AnimalPhoto[] {
  return animalPhotos(animalId).filter((p) => p.contentNotice === 'none');
}

function iNaturalistPhotos(animalId: string): AnimalPhoto[] {
  return (rows[animalId] ?? []).map(([photoId, ext, observer, license, month]) => {
    const base = `https://inaturalist-open-data.s3.amazonaws.com/photos/${photoId}`;
    return {
      id: `aphoto-${photoId}`,
      smallUrl: `${base}/small.${ext}`,
      mediumUrl: `${base}/medium.${ext}`,
      credit: `© ${observer} · ${license} · iNaturalist`,
      observer,
      month,
      contentNotice: contentNotices[photoId] ?? 'none',
    };
  });
}
