import { AnalysisState } from '../features/analysis/types';
import { ProjectState } from '../features/project/types';
import { TemplateState } from '../features/template/types';

/**
 * Root state interface combining all feature states
 */
export interface RootState {
  template: TemplateState;
  project: ProjectState;
  analysis: AnalysisState;
  // Add other feature states here as needed
}

/**
 * Async thunk types
 */
export interface ThunkConfig {
  state: RootState;
  rejectValue: Error;
}

/**
 * Action types
 */
export interface AsyncAction<T = void> {
  type: string;
  payload?: T;
  error?: Error;
  meta?: Record<string, unknown>;
}
