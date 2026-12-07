import type {
  Executor,
  FeaturedReview,
  FeatureId,
  FindingKey,
  LayerId,
  RunState,
  StepId,
} from './types';

export type Action =
  | { type: 'TOGGLE_FEATURE'; feature: FeatureId }
  | { type: 'SET_EXECUTOR'; feature: FeatureId; executor: Executor }
  | { type: 'TOGGLE_REVIEW'; feature: FeatureId }
  | { type: 'SET_FEATURED_REVIEW'; result: FeaturedReview }
  | { type: 'REVIEW_ALL_AI_TASKS' }
  | { type: 'TOGGLE_LAYER'; layer: LayerId }
  | { type: 'FIX_DEFECT'; feature: FeatureId }
  | { type: 'ACCEPT_FINDING'; key: FindingKey }
  | { type: 'RUN_PREFLIGHT' }
  | { type: 'RELEASE' }
  | { type: 'GO_TO_STEP'; step: StepId }
  | { type: 'ADVANCE' }
  | { type: 'LOAD_RUN'; state: RunState };
