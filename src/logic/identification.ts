import type { AnalysisStep } from '../models/Camera';

export const CAMPUS_SPECIES_COUNT = 148;

const STEP_LABELS = ['Leaf detected', 'Shape — palmate, 5 leaflets', 'Margin — finely serrate', 'Comparing to codex entries…'];

/** Total simulated analysis time in ms. Native: replaced by the on-device classifier. */
export const ANALYSIS_DURATION_MS = 3200;

/** Progress (0…1) at which each step completes. The last step finishes at 1. */
const STEP_THRESHOLDS = [0.2, 0.42, 0.62, 1];

export function analysisSteps(progress: number): AnalysisStep[] {
  return STEP_LABELS.map((label, index) => {
    const threshold = STEP_THRESHOLDS[index] ?? 1;
    const previous = STEP_THRESHOLDS[index - 1] ?? 0;
    const state = progress >= threshold ? 'done' : progress >= previous ? 'active' : 'pending';
    return { id: `step-${index}`, label, state };
  });
}

/** Eases the simulated progress so it feels like real work (fast start, slow finish). */
export function easeAnalysis(elapsedFraction: number): number {
  const t = Math.min(Math.max(elapsedFraction, 0), 1);
  return 1 - Math.pow(1 - t, 2.2);
}
