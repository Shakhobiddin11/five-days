import { MANDATORY_FEATURE_IDS } from '../content/scenario.ru';
import {
  assembledFindings,
  canAdvance,
  executorFor,
  needsFeaturedReview,
  unreviewedDefectFeatures,
} from './selectors';
import { FEATURE_IDS, LAYER_IDS, STEP_IDS, type RunState } from './types';

function sameValues<T>(first: readonly T[], second: readonly T[]): boolean {
  return (
    first.length === second.length &&
    first.every((value, index) => value === second[index])
  );
}

function sameExecutors(
  first: RunState['executors'],
  second: RunState['executors'],
): boolean {
  return (
    Object.keys(first).length === Object.keys(second).length &&
    FEATURE_IDS.every((id) => first[id] === second[id])
  );
}

function samePlan(first: RunState, second: RunState): boolean {
  return (
    sameValues(first.kept, second.kept) &&
    FEATURE_IDS.every(
      (id) => executorFor(first, id) === executorFor(second, id),
    ) &&
    sameValues(first.reviewed, second.reviewed) &&
    first.featuredReview === second.featuredReview &&
    sameValues(first.layers, second.layers) &&
    sameValues(first.fixedDefects, second.fixedDefects)
  );
}

export function normalize(state: RunState, previous?: RunState): RunState {
  const kept = FEATURE_IDS.filter(
    (id) => MANDATORY_FEATURE_IDS.includes(id) || state.kept.includes(id),
  );
  const executors: RunState['executors'] = {};
  kept.forEach((id) => {
    const executor = state.executors[id];
    if (executor === 'self' || executor === 'ai') executors[id] = executor;
  });

  const normalized: RunState = { ...state, kept, executors };
  const featuredRequired = needsFeaturedReview(normalized);
  if (
    !featuredRequired ||
    (previous &&
      executorFor(previous, 'journey') !== executorFor(normalized, 'journey'))
  ) {
    normalized.featuredReview = 'pending';
  }
  normalized.reviewed = kept.filter(
    (id) =>
      state.reviewed.includes(id) &&
      executors[id] === 'ai' &&
      (id !== 'journey' || !featuredRequired),
  );
  normalized.layers = LAYER_IDS.filter((id) => state.layers.includes(id));

  normalized.fixedDefects = unreviewedDefectFeatures(normalized).filter((id) =>
    state.fixedDefects.includes(id),
  );
  normalized.accepted = assembledFindings(normalized)
    .map(({ key }) => key)
    .filter((key) => state.accepted.includes(key));

  const editedPlan = previous !== undefined && !samePlan(previous, normalized);
  const furthestIndex = STEP_IDS.indexOf(state.furthest);
  const blocked = STEP_IDS.slice(0, furthestIndex).find(
    (step) => !canAdvance(normalized, step).allowed,
  );
  if (blocked) {
    normalized.furthest = blocked;
  } else if (normalized.furthest === 'finale' && editedPlan) {
    normalized.furthest = 'day5';
  }
  if (STEP_IDS.indexOf(state.step) > STEP_IDS.indexOf(normalized.furthest)) {
    normalized.step = normalized.furthest;
  }

  // The actual Day 5 measurement is invalid as soon as the plan changes. A
  // restored, canonical URL can retain its current flag without re-running QA.
  if (
    STEP_IDS.indexOf(normalized.furthest) < STEP_IDS.indexOf('day5') ||
    !samePlan(state, normalized) ||
    editedPlan
  ) {
    normalized.preflightRun = false;
  }

  if (
    samePlan(state, normalized) &&
    sameExecutors(state.executors, normalized.executors) &&
    sameValues(state.accepted, normalized.accepted) &&
    state.step === normalized.step &&
    state.furthest === normalized.furthest &&
    state.preflightRun === normalized.preflightRun
  ) {
    return state;
  }
  return normalized;
}
