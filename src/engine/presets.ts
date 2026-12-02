import { FEATURED_CASE } from '../content/featuredCase.ru';
import { MANDATORY_FEATURE_IDS } from '../content/scenario.ru';
import { FEATURE_IDS, LAYER_IDS, type FeatureId, type RunState } from './types';

export function createRun(): RunState {
  return {
    v: 1,
    mode: 'play',
    step: 'intro',
    furthest: 'intro',
    kept: [...FEATURE_IDS],
    executors: {},
    reviewed: [],
    featuredReview: 'pending',
    layers: [],
    fixedDefects: [],
    accepted: [],
    preflightRun: false,
  };
}

function atPreflight(kept: readonly FeatureId[]): RunState {
  return { ...createRun(), kept: [...kept], step: 'day5', furthest: 'day5' };
}

function allAi(kept: readonly FeatureId[]): RunState['executors'] {
  return Object.fromEntries(kept.map((id) => [id, 'ai' as const]));
}

export const ALL_SELF_MIN = atPreflight(MANDATORY_FEATURE_IDS);

const usesFeaturedHunt = FEATURED_CASE.kind !== 'reviewLog';

export const ALL_AI_NO_REVIEW: RunState = {
  ...atPreflight(MANDATORY_FEATURE_IDS),
  executors: allAi(MANDATORY_FEATURE_IDS),
  featuredReview: usesFeaturedHunt ? 'skipped' : 'pending',
};

const balancedKept = [
  ...MANDATORY_FEATURE_IDS,
  'darkTheme',
  'sound',
] satisfies FeatureId[];

export const BALANCED_CLEAN: RunState = {
  ...atPreflight(balancedKept),
  executors: allAi(balancedKept),
  reviewed: balancedKept.filter((id) => !usesFeaturedHunt || id !== 'journey'),
  featuredReview: usesFeaturedHunt ? 'found' : 'pending',
  layers: [...LAYER_IDS],
};

export const MAX_FEATURES: RunState = {
  ...atPreflight(FEATURE_IDS),
  executors: allAi(FEATURE_IDS),
  featuredReview: usesFeaturedHunt ? 'skipped' : 'pending',
};

// Evidence-backed draft. D-044 records the proposed delegation and review mapping.
export const MY_WEEK_FINAL = false;
export const MY_WEEK: RunState = {
  ...atPreflight(MANDATORY_FEATURE_IDS),
  mode: 'myWeek',
  step: 'finale',
  furthest: 'finale',
  executors: allAi(MANDATORY_FEATURE_IDS),
  reviewed: MANDATORY_FEATURE_IDS.filter(
    (id) => !usesFeaturedHunt || id !== 'journey',
  ),
  featuredReview: usesFeaturedHunt ? 'found' : 'pending',
  layers: [...LAYER_IDS],
  preflightRun: true,
};
