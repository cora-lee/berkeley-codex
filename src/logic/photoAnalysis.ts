import type { PendingPhoto, PhotoAnalysis, PhotoQualityIssue, PhotoReviewTone } from '../models/PhotoReview';

/**
 * On-device photo quality check, run on a small downscaled copy of each new photo.
 * Calibrated on the sample photos: sharp ones score 1200+, a slight softness ~150-300, clearly blurry ~35-70.
 * Plain heuristics in the prototype. NATIVE: Vision image aesthetics / a Core ML model; see NATIVE_TODO.md.
 */

/** RGBA pixels, row by row. Swift: a `CGImage` drawn into a small bitmap context. */
export interface PixelSample {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

/** Longest edge of the copy the checks run on. Small enough to be instant, big enough to see blur. */
export const ANALYSIS_EDGE = 160;

/** Mean brightness (0…255) below which a photo is too dark to identify anything. */
const DARK_MEAN = 45;
/** Mean brightness above which a photo is washed out. */
const BRIGHT_MEAN = 228;
/** Variance of the Laplacian below which there are no sharp edges anywhere: the photo is blurry. */
const BLUR_VARIANCE = 100;

function luma(data: Uint8ClampedArray, i: number): number {
  return 0.299 * (data[i] ?? 0) + 0.587 * (data[i + 1] ?? 0) + 0.114 * (data[i + 2] ?? 0);
}

export function meanBrightness(sample: PixelSample): number {
  const count = sample.width * sample.height;
  if (count === 0) return 0;
  let total = 0;
  for (let p = 0; p < count; p++) total += luma(sample.data, p * 4);
  return total / count;
}

/** Variance of the 4-neighbour Laplacian over the brightness channel: high when the photo has crisp edges. */
export function sharpness(sample: PixelSample): number {
  const { width, height, data } = sample;
  if (width < 3 || height < 3) return 0;
  const lum = new Float32Array(width * height);
  for (let p = 0; p < lum.length; p++) lum[p] = luma(data, p * 4);
  const at = (p: number) => lum[p] ?? 0;
  let sum = 0;
  let sumSq = 0;
  let n = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      const value = at(p - 1) + at(p + 1) + at(p - width) + at(p + width) - 4 * at(p);
      sum += value;
      sumSq += value * value;
      n++;
    }
  }
  const mean = sum / n;
  return sumSq / n - mean * mean;
}

export function assessQuality(sample: PixelSample): PhotoQualityIssue | null {
  const brightness = meanBrightness(sample);
  if (brightness < DARK_MEAN) return 'tooDark';
  if (brightness > BRIGHT_MEAN) return 'tooBright';
  if (sharpness(sample) < BLUR_VARIANCE) return 'blurry';
  return null;
}

export function analyzePhoto(sample: PixelSample): PhotoAnalysis {
  return { issue: assessQuality(sample) };
}

// MARK: - Review

/** What the quality check alone would do with a photo: keep it unless it found an issue. */
export function passesCheck(photo: { analysis: PhotoAnalysis }): boolean {
  return photo.analysis.issue === null;
}

/** Saved or not, after the student approved or edited the check's call. */
export function isAccepted(photo: PendingPhoto): boolean {
  return photo.isKept;
}

export function reviewTone(photo: PendingPhoto): PhotoReviewTone {
  return photo.isKept ? 'good' : 'poor';
}

const issueLabels: Record<PhotoQualityIssue, string> = {
  tooDark: 'Too dark',
  tooBright: 'Too bright',
  blurry: 'Blurry',
};

export function formatQualityIssue(issue: PhotoQualityIssue): string {
  return issueLabels[issue];
}

/** Short tag drawn on the photo, e.g. "Blurry", "Blurry · kept"; null for a good photo being kept. */
export function reviewBadge(photo: PendingPhoto): string | null {
  const issue = photo.analysis.issue ? issueLabels[photo.analysis.issue] : null;
  if (!photo.isKept) return issue ?? 'Not kept';
  return issue ? `${issue} · kept` : null;
}

/** e.g. "Blurry · won't be saved", "Blurry · keeping it anyway", "Looks good". */
export function reviewStatusLabel(photo: PendingPhoto): string {
  const issue = photo.analysis.issue ? issueLabels[photo.analysis.issue] : null;
  if (photo.isKept) return issue ? `${issue} · keeping it anyway` : 'Looks good';
  return issue ? `${issue} · won't be saved` : "Won't be saved";
}

/** The check's verdict as a headline, e.g. "1 photo won't be saved". */
export function formatQualityHeadline(photos: PendingPhoto[]): string {
  return `${formatPhotoCount(photos.filter((photo) => !passesCheck(photo)).length)} won't be saved`;
}

/** e.g. "Looks like: Blurry, Too dark. Approve to keep the other 2." */
export function formatQualityDetail(photos: PendingPhoto[]): string {
  const issues = [...new Set(photos.flatMap((photo) => (photo.analysis.issue ? [issueLabels[photo.analysis.issue]] : [])))];
  const passed = photos.filter(passesCheck).length;
  const outcome = passed === 0 ? 'take new photos' : passed === 1 ? 'keep the other photo' : `keep the other ${passed}`;
  return `Looks like: ${issues.join(', ')}. Approve to ${outcome}.`;
}

/** e.g. "2 kept · 1 won't be saved". */
export function formatReviewSummary(photos: PendingPhoto[]): string {
  const kept = photos.filter(isAccepted).length;
  const dropped = photos.length - kept;
  return [kept > 0 ? `${kept} kept` : '', dropped > 0 ? `${dropped} won't be saved` : '']
    .filter((part) => part !== '')
    .join(' · ');
}

export function formatPhotoCount(count: number): string {
  return count === 1 ? '1 photo' : `${count} photos`;
}
