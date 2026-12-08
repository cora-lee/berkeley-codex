// Sample photos for the seeded events, from Wikimedia Commons (Creative Commons or public domain).
// Every photo shows its credit; `page` is the Commons file page with the full license and author.
// Native: events carry the photos their hosts and attendees upload, fetched from the backend.

/** A freely licensed photo hotlinked from Wikimedia Commons. Swift: `struct CommonsPhoto`. */
export interface CommonsPhoto {
  /** 960px thumbnail served by Wikimedia. */
  url: string;
  /** '© Author · License', shown over the photo. */
  credit: string;
  /** Commons file page: author, license and the original. */
  page: string;
}

export const eventPhotos = {
  bayLaurelFlowers: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Umbellularia_californica_04.jpg/960px-Umbellularia_californica_04.jpg',
    credit: '© Eugene Zelenko · CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Umbellularia_californica_04.jpg',
  },
  volunteersPlantingSlope: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/-NPLD_2017-_Planting_Native_Plants_%2837451657792%29.jpg/960px--NPLD_2017-_Planting_Native_Plants_%2837451657792%29.jpg',
    credit: 'BLM California · Public domain',
    page: 'https://commons.wikimedia.org/wiki/File:-NPLD_2017-_Planting_Native_Plants_%2837451657792%29.jpg',
  },
  volunteersPlantingHillside: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/-NPLD_2017-_Planting_Native_Plants_%2837434883106%29.jpg/960px--NPLD_2017-_Planting_Native_Plants_%2837434883106%29.jpg',
    credit: 'BLM California · Public domain',
    page: 'https://commons.wikimedia.org/wiki/File:-NPLD_2017-_Planting_Native_Plants_%2837434883106%29.jpg',
  },
  strawberryCreekRedwoods: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/StrawberryCreek8.JPG/960px-StrawberryCreek8.JPG',
    credit: '© Coro · CC BY-SA 3.0',
    page: 'https://commons.wikimedia.org/wiki/File:StrawberryCreek8.JPG',
  },
  bayLaurelUnderstory: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Umbellularia_californica_-_January_2023_-_Sarah_Stierch.jpg/960px-Umbellularia_californica_-_January_2023_-_Sarah_Stierch.jpg',
    credit: 'Missvain · CC0',
    page: 'https://commons.wikimedia.org/wiki/File:Umbellularia_californica_-_January_2023_-_Sarah_Stierch.jpg',
  },
  birdWalkGroup: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/NMAAHC_Bird_Walk.jpg/960px-NMAAHC_Bird_Walk.jpg',
    credit: '© Dara Miles Wilson · CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:NMAAHC_Bird_Walk.jpg',
  },
  californiaTowhee: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/California_Towhee_%28Melozone_crissalis%29_foraging.jpg/960px-California_Towhee_%28Melozone_crissalis%29_foraging.jpg',
    credit: '© Saiquaticlifeform · CC BY 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:California_Towhee_%28Melozone_crissalis%29_foraging.jpg',
  },
  strawberryCreekIvyBanks: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/StrawberryCreek5.JPG/960px-StrawberryCreek5.JPG',
    credit: '© Coro · CC BY-SA 3.0',
    page: 'https://commons.wikimedia.org/wiki/File:StrawberryCreek5.JPG',
  },
  pulledWeeds: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Pulled_weeds_%287831352824%29.jpg/960px-Pulled_weeds_%287831352824%29.jpg',
    credit: '© Virginia State Parks staff · CC BY 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Pulled_weeds_%287831352824%29.jpg',
  },
  memorialGladeMorning: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Memorial_glade_at_UC_Berkeley_in_the_morning.jpg/960px-Memorial_glade_at_UC_Berkeley_in_the_morning.jpg',
    credit: '© Gabriel Classon · CC BY 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Memorial_glade_at_UC_Berkeley_in_the_morning.jpg',
  },
  litterPickup: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Cleanup_day_brings_together_Italian_and_American_volunteers_%286384251%29.jpg/960px-Cleanup_day_brings_together_Italian_and_American_volunteers_%286384251%29.jpg',
    credit: 'Anna Ciccotti · Public domain',
    page: 'https://commons.wikimedia.org/wiki/File:Cleanup_day_brings_together_Italian_and_American_volunteers_%286384251%29.jpg',
  },
  poppySeeds: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/SeedsCaliforniapoppy.jpg/960px-SeedsCaliforniapoppy.jpg',
    credit: 'Hardyplants · Public domain',
    page: 'https://commons.wikimedia.org/wiki/File:SeedsCaliforniapoppy.jpg',
  },
  lupineSeedPods: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Lupine_seed_pods_-_Flickr_-_CAJC%2C_in_the_PNW.jpg/960px-Lupine_seed_pods_-_Flickr_-_CAJC%2C_in_the_PNW.jpg',
    credit: '© CAJC: in the PNW · CC BY-SA 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Lupine_seed_pods_-_Flickr_-_CAJC%2C_in_the_PNW.jpg',
  },
  natureChallengeCameras: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Saltwells_City_Nature_Challenge_%2851185691600%29.jpg/960px-Saltwells_City_Nature_Challenge_%2851185691600%29.jpg',
    credit: '© Dudley Council · CC BY 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Saltwells_City_Nature_Challenge_%2851185691600%29.jpg',
  },
  eucalyptusGroveCanopy: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/99/UC_Berkeley_Eucalyptus_Grove_%2815715732600%29.jpg/960px-UC_Berkeley_Eucalyptus_Grove_%2815715732600%29.jpg',
    credit: '© Tony Webster · CC BY 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:UC_Berkeley_Eucalyptus_Grove_%2815715732600%29.jpg',
  },
  coastLiveOak: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Quercus_agrifolia_Berkeley_hills.jpg/960px-Quercus_agrifolia_Berkeley_hills.jpg',
    credit: 'Awinch1001 · CC0',
    page: 'https://commons.wikimedia.org/wiki/File:Quercus_agrifolia_Berkeley_hills.jpg',
  },
  valleyLifeSciences: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/Exterior_of_the_Valley_Life_Sciences_Building_dllu.jpg/960px-Exterior_of_the_Valley_Life_Sciences_Building_dllu.jpg',
    credit: '© Daniel L. Lu · CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Exterior_of_the_Valley_Life_Sciences_Building_dllu.jpg',
  },
  plantingByWater: {
    url: 'https://upload.wikimedia.org/wikipedia/commons/f/f0/Volunteer_planting_native_plants_for_erosion_control._%28b067b758-285c-45cc-b053-7c159431e01c%29.jpg',
    credit: 'National Park Service · Public domain',
    page: 'https://commons.wikimedia.org/wiki/File:Volunteer_planting_native_plants_for_erosion_control._%28b067b758-285c-45cc-b053-7c159431e01c%29.jpg',
  },
  snowberry: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Buds_and_berries%2C_Symphoricarpos_albus.jpg/960px-Buds_and_berries%2C_Symphoricarpos_albus.jpg',
    credit: '© Dominic Nelson · CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Buds_and_berries%2C_Symphoricarpos_albus.jpg',
  },
  honeyMushrooms: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Armillaria_mellea_620.jpg/960px-Armillaria_mellea_620.jpg',
    credit: '© Nathan Wilson · CC BY-SA 3.0',
    page: 'https://commons.wikimedia.org/wiki/File:Armillaria_mellea_620.jpg',
  },
  eucalyptusGroveTrunk: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/UC_Berkeley_Eucalyptus_Grove_%2815877217786%29.jpg/960px-UC_Berkeley_Eucalyptus_Grove_%2815877217786%29.jpg',
    credit: '© Tony Webster · CC BY 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:UC_Berkeley_Eucalyptus_Grove_%2815877217786%29.jpg',
  },
  strawberryCreekPool: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/StrawberryCreek4.JPG/960px-StrawberryCreek4.JPG',
    credit: '© Coro · CC BY-SA 3.0',
    page: 'https://commons.wikimedia.org/wiki/File:StrawberryCreek4.JPG',
  },
  streamSampling: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/NRCSIA99420_-_Iowa_%283533%29%28NRCS_Photo_Gallery%29.jpg/960px-NRCSIA99420_-_Iowa_%283533%29%28NRCS_Photo_Gallery%29.jpg',
    credit: 'Tim McCabe, USDA NRCS · Public domain',
    page: 'https://commons.wikimedia.org/wiki/File:NRCSIA99420_-_Iowa_%283533%29%28NRCS_Photo_Gallery%29.jpg',
  },
  pruningShrub: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/0031Men_of_the_Philippines_with_secateurs_pruning_shrubs_22.jpg/960px-0031Men_of_the_Philippines_with_secateurs_pruning_shrubs_22.jpg',
    credit: 'Judgefloro · CC0',
    page: 'https://commons.wikimedia.org/wiki/File:0031Men_of_the_Philippines_with_secateurs_pruning_shrubs_22.jpg',
  },
  westernRedbud: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Western_Redbud_%28Cercis_occidentalis%29_%285795251187%29.jpg/960px-Western_Redbud_%28Cercis_occidentalis%29_%285795251187%29.jpg',
    credit: '© Franco Folini · CC BY-SA 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Western_Redbud_%28Cercis_occidentalis%29_%285795251187%29.jpg',
  },
} satisfies Record<string, CommonsPhoto>;

export type EventPhotoName = keyof typeof eventPhotos;
