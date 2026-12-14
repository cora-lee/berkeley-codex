import type { CareCondition } from './CareReport';

/**
 * What the camera was opened for: identify a plant, post a photo to tonight's sunset, or photograph a quest spot
 * (neither of the last two identifies anything). Swift: `enum CameraPurpose { case identify, sunset, quest }`.
 */
export type CameraPurpose = 'identify' | 'sunset' | 'quest';

/** Swift: `enum CameraPhase { case viewfinder, review, analyzing, result }` */
export type CameraPhase = 'viewfinder' | 'review' | 'analyzing' | 'result';

/** Swift: `enum AnalysisStepState { case pending, active, done }` */
export type AnalysisStepState = 'pending' | 'active' | 'done';

export interface AnalysisStep {
  id: string;
  label: string;
  state: AnalysisStepState;
}

export interface IdentificationResult {
  speciesId: string;
  /** 0…1 */
  confidence: number;
  isNewEntry: boolean;
  foundAt: string;
  /** Signs this plant needs the grounds team, read from the photos along with the species. Empty when it looks healthy. */
  careSigns: CareCondition[];
}

export interface FocusPoint {
  /** 0…1 relative to the viewfinder. */
  x: number;
  y: number;
}
