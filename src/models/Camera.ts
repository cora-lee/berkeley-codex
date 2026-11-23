/** Swift: `enum CameraPhase { case viewfinder, analyzing, result }` */
export type CameraPhase = 'viewfinder' | 'analyzing' | 'result';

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
}

export interface FocusPoint {
  /** 0…1 relative to the viewfinder. */
  x: number;
  y: number;
}
