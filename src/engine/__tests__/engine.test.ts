import { describe, expect, it } from 'vitest';
import {
  BUDGET_HOURS,
  FEATURE_BY_ID,
  LAYER_BY_ID,
  MANDATORY_FEATURE_IDS,
} from '../../content/scenario.ru';
import type { Action } from '../actions';
import { normalize } from '../normalize';
import {
  ALL_AI_NO_REVIEW,
  ALL_SELF_MIN,
  BALANCED_CLEAN,
  createRun,
  MAX_FEATURES,
  MY_WEEK,
} from '../presets';
import { reducer } from '../reducer';
import {
  activeDefects,
  canAdvance,
  hoursBreakdown,
  hoursLeft,
  hoursUsed,
  latentDefects,
  predictedFindings,
  previewState,
  remainingReviewQuote,
} from '../selectors';
import type { RunState, StepId } from '../types';

function onDay(step: StepId, run: RunState = ALL_SELF_MIN): RunState {
  return { ...run, step, furthest: step };
}

describe('engine choices and transitions', () => {
  it('unlocks days one at a time and allows revisiting only past or unlocked steps', () => {
    const initial = createRun();
    expect(initial.step).toBe('intro');
    expect(reducer(initial, { type: 'GO_TO_STEP', step: 'day5' })).toBe(
      initial,
    );
    const day1 = reducer(initial, { type: 'ADVANCE' });
    expect(day1).toMatchObject({ step: 'day1', furthest: 'day1' });
    const day2 = reducer(day1, { type: 'ADVANCE' });
    expect(day2).toMatchObject({ step: 'day2', furthest: 'day2' });
    const previous = reducer(day2, { type: 'GO_TO_STEP', step: 'day1' });
    expect(previous).toMatchObject({ step: 'day1', furthest: 'day2' });
    expect(reducer(previous, { type: 'GO_TO_STEP', step: 'day2' })).toEqual(
      day2,
    );
  });

  it('keeps mandatory scope and allows optional scope to be cut and restored only on Day 1', () => {
    const state = onDay('day1', createRun());
    for (const feature of MANDATORY_FEATURE_IDS) {
      expect(reducer(state, { type: 'TOGGLE_FEATURE', feature })).toBe(state);
    }
    const cut = reducer(state, { type: 'TOGGLE_FEATURE', feature: 'chat' });
    expect(cut.kept).not.toContain('chat');
    expect(state.kept).toContain('chat');
    expect(reducer(cut, { type: 'TOGGLE_FEATURE', feature: 'chat' })).toEqual(
      state,
    );
    const next = reducer(cut, { type: 'ADVANCE' });
    expect(reducer(next, { type: 'TOGGLE_FEATURE', feature: 'chat' })).toBe(
      next,
    );
  });

  it('blocks Day 2 advancement over budget and opens it after delegated work fits', () => {
    let state = onDay('day2', createRun());
    expect(hoursUsed(state)).toBe(41.5);
    expect(canAdvance(state)).toMatchObject({
      allowed: false,
      reason: expect.stringContaining('Перебор'),
    });
    expect(reducer(state, { type: 'ADVANCE' })).toBe(state);
    for (const feature of ['journey', 'chat', 'scene3d'] as const) {
      state = reducer(state, { type: 'SET_EXECUTOR', feature, executor: 'ai' });
    }
    expect(hoursUsed(state)).toBe(29);
    expect(canAdvance(state)).toEqual({ allowed: true, reason: null });
    expect(reducer(state, { type: 'ADVANCE' }).step).toBe('day3');
  });

  it('requires a separate decision for the featured case and charges successful reviews once', () => {
    const pending = onDay('day3', {
      ...ALL_AI_NO_REVIEW,
      featuredReview: 'pending',
    });
    expect(reducer(pending, { type: 'ADVANCE' })).toBe(pending);
    expect(canAdvance(pending).allowed).toBe(false);
    expect(
      reducer(pending, { type: 'TOGGLE_REVIEW', feature: 'journey' }),
    ).toBe(pending);

    const ordinaryReview = reducer(pending, {
      type: 'TOGGLE_REVIEW',
      feature: 'workflow',
    });
    expect(ordinaryReview.reviewed).toEqual(['workflow']);
    expect(hoursUsed(ordinaryReview) - hoursUsed(pending)).toBe(
      FEATURE_BY_ID.workflow.aiFailure.reviewHours,
    );
    expect(
      reducer(ordinaryReview, { type: 'TOGGLE_REVIEW', feature: 'workflow' }),
    ).toEqual(pending);

    const found = reducer(ordinaryReview, {
      type: 'SET_FEATURED_REVIEW',
      result: 'found',
    });
    expect(hoursUsed(found) - hoursUsed(ordinaryReview)).toBe(
      FEATURE_BY_ID.journey.aiFailure.reviewHours,
    );
    expect(
      reducer(found, { type: 'SET_FEATURED_REVIEW', result: 'found' }),
    ).toBe(found);
    const day4 = reducer(found, { type: 'ADVANCE' });
    expect(day4.step).toBe('day4');
    expect(activeDefects(day4)).not.toContain('journeyDefect');
    expect(activeDefects(day4)).not.toContain('workflowDefect');

    const skipped = reducer(pending, {
      type: 'SET_FEATURED_REVIEW',
      result: 'skipped',
    });
    expect(hoursUsed(skipped)).toBe(hoursUsed(pending));
    expect(activeDefects(reducer(skipped, { type: 'ADVANCE' }))).toContain(
      'journeyDefect',
    );
  });

  it('reviews only the remaining AI tasks in one affordable action', () => {
    const pending = onDay('day3', {
      ...ALL_AI_NO_REVIEW,
      featuredReview: 'pending',
      reviewed: ['workflow'],
    });
    const quote = remainingReviewQuote(pending);
    expect(quote.features).toContain('journey');
    expect(quote.features).not.toContain('workflow');
    const reviewed = reducer(pending, { type: 'REVIEW_ALL_AI_TASKS' });
    expect(reviewed.featuredReview).toBe('found');
    expect(reviewed.reviewed).not.toContain('journey');
    expect(reviewed.reviewed).toContain('workflow');
    expect(remainingReviewQuote(reviewed).features).toEqual([]);
    expect(hoursUsed(reviewed) - hoursUsed(pending)).toBe(quote.additional);
    expect(reducer(reviewed, { type: 'REVIEW_ALL_AI_TASKS' })).toBe(reviewed);
    const manual = onDay('day3');
    expect(reducer(manual, { type: 'REVIEW_ALL_AI_TASKS' })).toBe(manual);
    expect(reducer(ALL_AI_NO_REVIEW, { type: 'REVIEW_ALL_AI_TASKS' })).toBe(
      ALL_AI_NO_REVIEW,
    );
  });

  it('quotes the exact mixed-plan delta when review replaces a previously applied fix', () => {
    const state = {
      ...onDay('day3'),
      furthest: 'day5',
      executors: { core: 'ai', workflow: 'ai' },
      fixedDefects: ['core'],
      preflightRun: true,
    } satisfies RunState;
    expect(remainingReviewQuote(state)).toEqual({
      features: ['core', 'workflow'],
      review: 1,
      replacedFixes: 1.5,
      additional: -0.5,
    });
    const reviewed = reducer(state, { type: 'REVIEW_ALL_AI_TASKS' });
    expect(reviewed.reviewed).toEqual(['core', 'workflow']);
    expect(reviewed.fixedDefects).toEqual([]);
    expect(reviewed.preflightRun).toBe(false);
    expect(hoursUsed(reviewed)).toBe(hoursUsed(state) - 0.5);
    expect(
      reducer(reviewed, { type: 'TOGGLE_REVIEW', feature: 'workflow' })
        .reviewed,
    ).toEqual(['core']);
  });

  it('rejects reviews, layers and fixes that would exceed the available hours', () => {
    const review = onDay('day3', {
      ...MAX_FEATURES,
      executors: {
        ...MAX_FEATURES.executors,
        chat: 'self',
        scene3d: 'self',
        workflow: 'self',
        darkTheme: 'self',
        sound: 'self',
      },
      featuredReview: 'pending',
    });
    expect(hoursLeft(review)).toBe(0.5);
    expect(remainingReviewQuote(review).additional).toBeGreaterThan(0.5);
    expect(reducer(review, { type: 'REVIEW_ALL_AI_TASKS' })).toBe(review);
    expect(
      reducer(review, { type: 'SET_FEATURED_REVIEW', result: 'found' }),
    ).toBe(review);

    const polish = onDay('day4', {
      ...MAX_FEATURES,
      layers: ['motion', 'mobile', 'a11y', 'tests'],
    });
    expect(hoursLeft(polish)).toBe(3);
    expect(reducer(polish, { type: 'TOGGLE_LAYER', layer: 'design' })).toBe(
      polish,
    );

    const preflight: RunState = {
      ...MAX_FEATURES,
      layers: ['design', 'motion', 'mobile', 'tests'],
      fixedDefects: ['share'],
    };
    expect(hoursLeft(preflight)).toBe(0);
    expect(reducer(preflight, { type: 'FIX_DEFECT', feature: 'chat' })).toBe(
      preflight,
    );
  });

  it('records preflight, retains accepted risks, and charges each successful defect fix only once', () => {
    expect(reducer(onDay('day4'), { type: 'RUN_PREFLIGHT' }).preflightRun).toBe(
      false,
    );
    const checked = reducer(ALL_AI_NO_REVIEW, { type: 'RUN_PREFLIGHT' });
    expect(checked.preflightRun).toBe(true);
    const accepted = reducer(checked, {
      type: 'ACCEPT_FINDING',
      key: 'defect:workflow',
    });
    expect(accepted.preflightRun).toBe(true);
    expect(
      predictedFindings(accepted).find(({ key }) => key === 'defect:workflow')
        ?.status,
    ).toBe('accepted');
    expect(
      reducer(accepted, { type: 'ACCEPT_FINDING', key: 'defect:chat' }),
    ).toBe(accepted);

    const fixed = reducer(accepted, {
      type: 'FIX_DEFECT',
      feature: 'workflow',
    });
    expect(fixed.fixedDefects).toEqual(['workflow']);
    expect(fixed.accepted).not.toContain('defect:workflow');
    expect(fixed.preflightRun).toBe(false);
    expect(hoursUsed(fixed) - hoursUsed(accepted)).toBe(
      FEATURE_BY_ID.workflow.aiFailure.fixHours,
    );
    expect(activeDefects(fixed)).not.toContain('workflowDefect');
    expect(reducer(fixed, { type: 'FIX_DEFECT', feature: 'workflow' })).toBe(
      fixed,
    );

    const released = reducer(fixed, { type: 'RELEASE' });
    expect(released).toMatchObject({ step: 'finale', furthest: 'finale' });
    expect(released.accepted).toEqual(
      predictedFindings(fixed).map(({ key }) => key),
    );
    expect(reducer(fixed, { type: 'ADVANCE' })).toEqual(released);
    expect(reducer(onDay('day4'), { type: 'RELEASE' }).step).toBe('day4');
  });

  it('resolves a missing layer through the layer alone, with no double charge (§3.6)', () => {
    const state = {
      ...ALL_SELF_MIN,
      accepted: ['missingLayer:mobile'],
      preflightRun: true,
    };
    const updated = reducer(state, { type: 'TOGGLE_LAYER', layer: 'mobile' });
    expect(updated.layers).toEqual(['mobile']);
    expect(updated.fixedDefects).toEqual([]);
    expect(updated.accepted).toEqual([]);
    expect(updated.preflightRun).toBe(false);
    expect(hoursUsed(updated) - hoursUsed(state)).toBe(
      LAYER_BY_ID.mobile.hours,
    );
    expect(
      predictedFindings(updated).some(
        ({ key }) => key === 'missingLayer:mobile',
      ),
    ).toBe(false);
  });
});

describe('release after revisiting the plan', () => {
  it('keeps an unchanged release unlocked while revisiting the plan', () => {
    const checked = reducer(ALL_AI_NO_REVIEW, { type: 'RUN_PREFLIGHT' });
    const released = reducer(checked, { type: 'RELEASE' });
    const day2 = reducer(released, { type: 'GO_TO_STEP', step: 'day2' });

    const unchanged = reducer(day2, {
      type: 'SET_EXECUTOR',
      feature: 'workflow',
      executor: 'ai',
    });
    expect(unchanged).toBe(day2);
    expect(reducer(unchanged, { type: 'GO_TO_STEP', step: 'finale' })).toEqual(
      released,
    );
  });

  it.each([
    ['day1', { type: 'TOGGLE_FEATURE', feature: 'chat' }],
    ['day2', { type: 'SET_EXECUTOR', feature: 'workflow', executor: 'self' }],
    ['day3', { type: 'TOGGLE_REVIEW', feature: 'workflow' }],
    ['day3', { type: 'SET_FEATURED_REVIEW', result: 'found' }],
    ['day4', { type: 'TOGGLE_LAYER', layer: 'mobile' }],
    ['day5', { type: 'FIX_DEFECT', feature: 'workflow' }],
  ] satisfies [StepId, Action][])(
    'requires a fresh release from Day 5 after a %s edit (%j)',
    (step, edit) => {
      const checked = reducer(ALL_AI_NO_REVIEW, { type: 'RUN_PREFLIGHT' });
      const released = reducer(checked, { type: 'RELEASE' });
      const revisited = reducer(released, { type: 'GO_TO_STEP', step });
      const edited = reducer(revisited, edit);

      expect(edited).toMatchObject({
        step,
        furthest: 'day5',
        preflightRun: false,
      });
      expect(reducer(edited, { type: 'GO_TO_STEP', step: 'finale' })).toBe(
        edited,
      );
      if (step !== 'day5')
        expect(reducer(edited, { type: 'RELEASE' })).toBe(edited);
      expect(edited.accepted).toContain('defect:core');

      const day5 = reducer(edited, { type: 'GO_TO_STEP', step: 'day5' });
      const releasedAgain = reducer(day5, { type: 'RELEASE' });
      expect(releasedAgain).toMatchObject({
        step: 'finale',
        furthest: 'finale',
      });
      expect(releasedAgain.accepted).toEqual(
        predictedFindings(day5).map(({ key }) => key),
      );
    },
  );

  it('keeps the earliest blocked gate after an edit invalidates a release', () => {
    const checked = reducer(
      { ...MAX_FEATURES, layers: ['design', 'motion', 'mobile', 'a11y'] },
      { type: 'RUN_PREFLIGHT' },
    );
    expect(hoursUsed(checked)).toBeLessThanOrEqual(BUDGET_HOURS);
    const released = reducer(checked, { type: 'RELEASE' });
    const day2 = reducer(released, { type: 'GO_TO_STEP', step: 'day2' });
    const overBudget = reducer(day2, {
      type: 'SET_EXECUTOR',
      feature: 'chat',
      executor: 'self',
    });

    expect(hoursUsed(overBudget)).toBeGreaterThan(BUDGET_HOURS);
    expect(overBudget).toMatchObject({
      step: 'day2',
      furthest: 'day2',
      preflightRun: false,
    });
    expect(reducer(overBudget, { type: 'GO_TO_STEP', step: 'day5' })).toBe(
      overBudget,
    );
  });
});

describe('normalization (§3.11)', () => {
  it('repairs persisted choices, preserves required scope, and is pure and idempotent', () => {
    const stale: RunState = {
      ...ALL_SELF_MIN,
      kept: ['share', 'share'],
      executors: { chat: 'ai', workflow: 'self' },
      reviewed: ['chat', 'workflow'],
      featuredReview: 'found',
      layers: ['a11y', 'a11y'],
      fixedDefects: ['chat', 'workflow'],
      accepted: [
        'defect:chat',
        'defect:workflow',
        'missingLayer:a11y',
        'missingLayer:mobile',
      ],
      preflightRun: true,
    };
    const before = structuredClone(stale);
    const normalized = normalize(stale);
    expect(stale).toEqual(before);
    expect(normalized).toMatchObject({
      kept: MANDATORY_FEATURE_IDS,
      executors: { workflow: 'self' },
      reviewed: [],
      featuredReview: 'pending',
      layers: ['a11y'],
      fixedDefects: [],
      accepted: ['missingLayer:mobile'],
      preflightRun: false,
    });
    expect(normalized.executors).not.toHaveProperty('chat');
    expect(normalize(normalized)).toEqual(normalized);
    expect(reducer(createRun(), { type: 'LOAD_RUN', state: stale })).toEqual(
      normalized,
    );
  });

  it('invalidates Day 5 measurements and resets the featured review after changing executor', () => {
    const current: RunState = {
      ...BALANCED_CLEAN,
      step: 'day2',
      layers: ['design'],
      preflightRun: true,
    };
    const doItMyself = reducer(current, {
      type: 'SET_EXECUTOR',
      feature: 'journey',
      executor: 'self',
    });
    expect(doItMyself.featuredReview).toBe('pending');
    expect(doItMyself.preflightRun).toBe(false);
    const delegateAgain = reducer(doItMyself, {
      type: 'SET_EXECUTOR',
      feature: 'journey',
      executor: 'ai',
    });
    expect(delegateAgain.featuredReview).toBe('pending');
    expect(canAdvance(delegateAgain, 'day3').allowed).toBe(false);
    expect(delegateAgain.furthest).toBe('day3');
  });

  it('returns to the earliest over-budget gate when earlier choices invalidate later progress', () => {
    const revised = normalize(
      { ...MAX_FEATURES, executors: {}, preflightRun: true },
      MAX_FEATURES,
    );
    expect(hoursUsed(revised)).toBeGreaterThan(BUDGET_HOURS);
    expect(revised).toMatchObject({
      step: 'day2',
      furthest: 'day2',
      preflightRun: false,
    });
    expect(canAdvance(revised, 'day1').allowed).toBe(true);
    expect(canAdvance(revised, 'day2').allowed).toBe(false);
  });
});

describe('hours and preview selectors', () => {
  it('accounts for build, ordinary and featured review, layers and fixes', () => {
    const state: RunState = {
      ...ALL_AI_NO_REVIEW,
      reviewed: ['core', 'stack'],
      featuredReview: 'found',
      layers: ['design'],
      fixedDefects: ['comparison'],
    };
    expect(hoursBreakdown(state)).toEqual({
      build: 8,
      review: 2,
      layers: 4,
      fixes: 1,
    });
    expect(hoursUsed(state)).toBe(15);
    expect(hoursLeft(state)).toBe(15);
    expect(activeDefects(state)).toEqual(['workflowDefect', 'shareDefect']);
    expect(predictedFindings(state)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'defect:workflow',
          detection: 'dom',
          status: 'open',
        }),
        expect.objectContaining({
          key: 'defect:share',
          detection: 'rule',
          status: 'open',
        }),
        expect.objectContaining({
          key: 'missingLayer:mobile',
          detection: 'dom',
          fixHours: 3,
        }),
        expect.objectContaining({
          key: 'missingLayer:tests',
          detection: 'rule',
          fixHours: 3,
        }),
      ]),
    );
  });

  it.each([
    ['intro', 'empty'],
    ['day1', 'wireframe'],
    ['day2', 'content'],
    ['day3', 'content'],
    ['day4', 'assembled'],
    ['day5', 'assembled'],
    ['finale', 'assembled'],
  ] as const)(
    'maps %s to %s and reveals defects only after review',
    (step, stage) => {
      const state = onDay(step, { ...ALL_AI_NO_REVIEW, layers: ['design'] });
      const preview = previewState(state, 'desktop');
      expect(preview).toMatchObject({ stage, device: 'desktop' });
      if (stage === 'empty') {
        expect(preview.blocks).toEqual([]);
      } else {
        expect(preview.blocks).toEqual(
          expect.arrayContaining([
            'header',
            'hero',
            'footer',
            'comparison',
            'share',
          ]),
        );
        expect(preview.blocks).not.toContain('chat');
      }
      expect(preview.layers).toEqual(stage === 'assembled' ? ['design'] : []);
      expect(latentDefects(state)).toEqual(
        stage === 'content'
          ? MANDATORY_FEATURE_IDS.map((id) => `${id}Defect`)
          : [],
      );
      expect(preview.defects).toEqual(
        stage === 'assembled'
          ? MANDATORY_FEATURE_IDS.map((id) => `${id}Defect`)
          : [],
      );
      if (stage !== 'assembled') expect(predictedFindings(state)).toEqual([]);
    },
  );

  it('keeps the comparison and sharing preview blocks in every normalized preset', () => {
    for (const run of [
      ALL_SELF_MIN,
      ALL_AI_NO_REVIEW,
      BALANCED_CLEAN,
      MAX_FEATURES,
      MY_WEEK,
    ]) {
      expect(previewState(normalize(run)).blocks).toEqual(
        expect.arrayContaining(['comparison', 'share']),
      );
    }
  });
});
