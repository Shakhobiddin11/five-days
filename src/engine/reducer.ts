import { BUDGET_HOURS, FEATURE_BY_ID } from '../content/scenario.ru';
import type { Action } from './actions';
import { normalize } from './normalize';
import {
  canAdvance,
  executorFor,
  hoursUsed,
  needsFeaturedReview,
  predictedFindings,
  remainingReviewQuote,
  unreviewedDefectFeatures,
} from './selectors';
import { STEP_IDS, type RunState } from './types';

function toggle<T>(values: readonly T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

function applyAffordableChange(state: RunState, candidate: RunState): RunState {
  const updated = normalize(candidate, state);
  const total = hoursUsed(updated);
  return total <= BUDGET_HOURS || total <= hoursUsed(state) ? updated : state;
}

function release(state: RunState): RunState {
  if (state.step !== 'day5') return state;
  return {
    ...state,
    step: 'finale',
    furthest: 'finale',
    accepted: predictedFindings(state).map(({ key }) => key),
  };
}

export function reducer(state: RunState, action: Action): RunState {
  switch (action.type) {
    case 'LOAD_RUN':
      return normalize(action.state);
    case 'GO_TO_STEP':
      if (
        action.step === state.step ||
        STEP_IDS.indexOf(action.step) > STEP_IDS.indexOf(state.furthest)
      )
        return state;
      return { ...state, step: action.step };
    case 'ADVANCE': {
      if (!canAdvance(state).allowed) return state;
      if (state.step === 'day5') return release(state);
      const step = STEP_IDS[STEP_IDS.indexOf(state.step) + 1];
      if (!step) return state;
      const furthest =
        STEP_IDS.indexOf(step) > STEP_IDS.indexOf(state.furthest)
          ? step
          : state.furthest;
      return { ...state, step, furthest };
    }
    case 'TOGGLE_FEATURE':
      if (state.step !== 'day1' || FEATURE_BY_ID[action.feature].mandatory)
        return state;
      return normalize(
        { ...state, kept: toggle(state.kept, action.feature) },
        state,
      );
    case 'SET_EXECUTOR':
      if (
        state.step !== 'day2' ||
        !state.kept.includes(action.feature) ||
        executorFor(state, action.feature) === action.executor
      )
        return state;
      return normalize(
        {
          ...state,
          executors: { ...state.executors, [action.feature]: action.executor },
        },
        state,
      );
    case 'TOGGLE_REVIEW':
      if (
        state.step !== 'day3' ||
        !state.kept.includes(action.feature) ||
        executorFor(state, action.feature) !== 'ai' ||
        (action.feature === 'journey' && needsFeaturedReview(state))
      )
        return state;
      return applyAffordableChange(state, {
        ...state,
        reviewed: toggle(state.reviewed, action.feature),
      });
    case 'SET_FEATURED_REVIEW':
      if (
        state.step !== 'day3' ||
        !needsFeaturedReview(state) ||
        state.featuredReview === action.result
      )
        return state;
      return applyAffordableChange(state, {
        ...state,
        featuredReview: action.result,
      });
    case 'REVIEW_ALL_AI_TASKS': {
      if (state.step !== 'day3') return state;
      const { features } = remainingReviewQuote(state);
      if (features.length === 0) return state;
      const featured = needsFeaturedReview(state);
      return applyAffordableChange(state, {
        ...state,
        featuredReview: featured ? 'found' : state.featuredReview,
        reviewed: [
          ...state.reviewed,
          ...features.filter((id) => !featured || id !== 'journey'),
        ],
      });
    }
    case 'TOGGLE_LAYER':
      if (state.step !== 'day4' && state.step !== 'day5') return state;
      return applyAffordableChange(state, {
        ...state,
        layers: toggle(state.layers, action.layer),
      });
    case 'FIX_DEFECT':
      if (
        state.step !== 'day5' ||
        state.fixedDefects.includes(action.feature) ||
        !unreviewedDefectFeatures(state).includes(action.feature)
      )
        return state;
      return applyAffordableChange(state, {
        ...state,
        fixedDefects: [...state.fixedDefects, action.feature],
      });
    case 'ACCEPT_FINDING':
      if (
        state.step !== 'day5' ||
        state.accepted.includes(action.key) ||
        !predictedFindings(state).some(({ key }) => key === action.key)
      )
        return state;
      return normalize({ ...state, accepted: [...state.accepted, action.key] });
    case 'RUN_PREFLIGHT':
      if (state.step !== 'day5' || state.preflightRun) return state;
      return { ...state, preflightRun: true };
    case 'RELEASE':
      return release(state);
  }
}
