/**
 * Why a photo is covered until the viewer chooses to see it. Nature photos can show predation, dead or injured
 * animals: real and worth seeing, but not something to scroll into unasked.
 * Swift: `enum ContentNotice: String { case none, predation, deadAnimal, injuredAnimal }`.
 */
export type ContentNotice = 'none' | 'predation' | 'deadAnimal' | 'injuredAnimal';
