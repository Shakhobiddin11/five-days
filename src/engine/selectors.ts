import { FEATURED_CASE } from '../content/featuredCase.ru';
import {
  BUDGET_HOURS,
  FEATURE_BY_ID,
  LAYERS,
  LAYER_BY_ID,
} from '../content/scenario.ru';
import {
  DOM_CHECK_IDS,
  PREVIEW_BLOCK_IDS,
  type CheckId,
  type DefectId,
  type Executor,
  type FeaturedCase,
  type FeatureId,
  type Finding,
  type PreviewStage,
  type PreviewState,
  type RunState,
  type StepId,
} from './types';

const stageForStep: Record<StepId, PreviewStage> = {
  intro: 'empty',
  day1: 'wireframe',
  day2: 'content',
  day3: 'content',
  day4: 'assembled',
  day5: 'assembled',
  finale: 'assembled',
};

export function executorFor(state: RunState, feature: FeatureId): Executor {
  return state.executors[feature] ?? 'self';
}

export function manualHours(state: RunState): number {
  return state.kept.reduce(
    (hours, id) => hours + FEATURE_BY_ID[id].hours.self,
    0,
  );
}

export function minBuildHours(state: RunState): number {
  return state.kept.reduce(
    (hours, id) => hours + FEATURE_BY_ID[id].hours.ai,
    0,
  );
}

export function hoursBreakdown(state: RunState) {
  return {
    build: state.kept.reduce(
      (hours, id) => hours + FEATURE_BY_ID[id].hours[executorFor(state, id)],
      0,
    ),
    review: state.reviewed.reduce(
      (hours, id) => hours + FEATURE_BY_ID[id].aiFailure.reviewHours,
      state.featuredReview === 'found'
        ? FEATURE_BY_ID.journey.aiFailure.reviewHours
        : 0,
    ),
    layers: state.layers.reduce(
      (hours, id) => hours + LAYER_BY_ID[id].hours,
      0,
    ),
    fixes: state.fixedDefects.reduce(
      (hours, id) => hours + FEATURE_BY_ID[id].aiFailure.fixHours,
      0,
    ),
  };
}

export function hoursUsed(state: RunState): number {
  const { build, review, layers, fixes } = hoursBreakdown(state);
  return build + review + layers + fixes;
}

export function hoursLeft(state: RunState): number {
  return BUDGET_HOURS - hoursUsed(state);
}

export function needsFeaturedReview(
  state: RunState,
  kind: FeaturedCase['kind'] = FEATURED_CASE.kind,
): boolean {
  return executorFor(state, 'journey') === 'ai' && kind !== 'reviewLog';
}

type Gate =
  { allowed: true; reason: null } | { allowed: false; reason: string };

export function canAdvance(state: RunState, step: StepId = state.step): Gate {
  if (step === 'day1' && minBuildHours(state) > BUDGET_HOURS) {
    return {
      allowed: false,
      reason: 'Даже с AI не успеть. Вырежи что-нибудь.',
    };
  }
  if (step === 'day2' && hoursLeft(state) < 0) {
    const excess = String(-hoursLeft(state)).replace('.', ',');
    return {
      allowed: false,
      reason: `Перебор на ${excess}\u00a0ч. Передайте больше задач AI или вернитесь к первой главе.`,
    };
  }
  if (
    step === 'day3' &&
    needsFeaturedReview(state) &&
    state.featuredReview === 'pending'
  ) {
    return { allowed: false, reason: 'Проверь или пропусти центральный кейс.' };
  }
  if (step === 'finale') {
    return { allowed: false, reason: 'Неделя завершена.' };
  }
  return { allowed: true, reason: null };
}

// Review validity is independent of the currently displayed day. A visit to an
// earlier screen must not erase the fixes or accepted findings from a later day.
export function unreviewedDefectFeatures(state: RunState): FeatureId[] {
  return state.kept.filter(
    (id) =>
      executorFor(state, id) === 'ai' &&
      (id === 'journey' && needsFeaturedReview(state)
        ? state.featuredReview !== 'found'
        : !state.reviewed.includes(id)),
  );
}

export function remainingReviewQuote(state: RunState) {
  const features = unreviewedDefectFeatures(state);
  let review = 0;
  let replacedFixes = 0;
  for (const id of features) {
    const price = reviewPrice(state, id);
    review += price.review;
    replacedFixes += price.replacedFixes;
  }
  return {
    features,
    review,
    replacedFixes,
    additional: review - replacedFixes,
  };
}

export function reviewPrice(state: RunState, id: FeatureId) {
  const { reviewHours: review, fixHours } = FEATURE_BY_ID[id].aiFailure;
  const replacedFixes = state.fixedDefects.includes(id) ? fixHours : 0;
  return { review, replacedFixes, additional: review - replacedFixes };
}

function unfixedDefectFeatures(state: RunState): FeatureId[] {
  return unreviewedDefectFeatures(state).filter(
    (id) => !state.fixedDefects.includes(id),
  );
}

export function latentDefects(state: RunState): DefectId[] {
  if (stageForStep[state.step] !== 'content') return [];
  return unfixedDefectFeatures(state).map(
    (id) => FEATURE_BY_ID[id].aiFailure.defect,
  );
}

export function activeDefects(state: RunState): DefectId[] {
  if (stageForStep[state.step] !== 'assembled') return [];
  return unfixedDefectFeatures(state).map(
    (id) => FEATURE_BY_ID[id].aiFailure.defect,
  );
}

function detectionFor(check: CheckId): Finding['detection'] {
  return DOM_CHECK_IDS.some((id) => id === check) ? 'dom' : 'rule';
}

export function assembledFindings(state: RunState): Finding[] {
  const defects = unfixedDefectFeatures(state).map((id): Finding => {
    const { check, title, impact, fixHours } = FEATURE_BY_ID[id].aiFailure;
    const key = `defect:${id}`;
    return {
      key,
      check,
      title,
      impact,
      fixHours,
      detection: detectionFor(check),
      source: { kind: 'defect', feature: id },
      status: state.accepted.includes(key) ? 'accepted' : 'open',
    };
  });
  const missingLayers = LAYERS.flatMap(
    ({ id, hours, missingFinding }): Finding[] => {
      if (state.layers.includes(id) || !missingFinding) return [];
      const key = `missingLayer:${id}`;
      return [
        {
          ...missingFinding,
          key,
          detection: detectionFor(missingFinding.check),
          source: { kind: 'missingLayer', layer: id },
          fixHours: hours,
          status: state.accepted.includes(key) ? 'accepted' : 'open',
        },
      ];
    },
  );
  return [...defects, ...missingLayers];
}

export function predictedFindings(state: RunState): Finding[] {
  return stageForStep[state.step] === 'assembled'
    ? assembledFindings(state)
    : [];
}

export function previewState(
  state: RunState,
  device: PreviewState['device'] = 'phone',
): PreviewState {
  const stage = stageForStep[state.step];
  const blocks = new Set(
    state.kept.map((id) => FEATURE_BY_ID[id].previewBlock),
  );
  if (state.kept.includes('core')) {
    blocks.add('header');
    blocks.add('hero');
    blocks.add('footer');
  }
  return {
    stage,
    blocks:
      stage === 'empty'
        ? []
        : PREVIEW_BLOCK_IDS.filter((block) => blocks.has(block)),
    layers: stage === 'assembled' ? [...state.layers] : [],
    defects: activeDefects(state),
    device,
  };
}
