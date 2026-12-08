import type { CareCondition } from './CareReport';

/**
 * What the camera was opened for: identify a plant, or post a photo to tonight's sunset (no identification).
 * Swift: `enum CameraPurpose { case identify, sunset }`.
 */
export type CameraPurpose = 'identify' | 'sunset';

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
