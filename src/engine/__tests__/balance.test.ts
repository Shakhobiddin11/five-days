import { describe, expect, it } from 'vitest';
import { FEATURED_CASE } from '../../content/featuredCase.ru';
import {
  BUDGET_HOURS,
  FEATURE_BY_ID,
  FEATURES,
  MANDATORY_FEATURE_IDS,
  OPTIONAL_FEATURE_IDS,
  SELF_REASONABLE,
} from '../../content/scenario.ru';
import { RunStateSchema } from '../../content/schema';
import { normalize } from '../normalize';
import { createRun, MY_WEEK, MY_WEEK_FINAL } from '../presets';
import { canAdvance, hoursUsed, predictedFindings } from '../selectors';
import { LAYER_IDS } from '../types';
import type { FeatureId, LayerId, RunState } from '../types';

const strategies = ['self', 'ai', 'aiReviewed'] as const;
type Strategy = (typeof strategies)[number];

function subsets<T>(items: readonly T[]): T[][] {
  const result = [];
  for (let mask = 0; mask < 2 ** items.length; mask++) {
    result.push(items.filter((_, index) => (mask & (1 << index)) !== 0));
  }
  return result;
}

function atPreflight(
  optional: FeatureId[],
  strategy: Strategy,
  layers: readonly LayerId[],
): RunState {
  const kept = [...MANDATORY_FEATURE_IDS, ...optional];
  const hasFeaturedHunt = FEATURED_CASE.kind !== 'reviewLog';
  return {
    ...createRun(),
    step: 'day5',
    furthest: 'day5',
    kept,
    executors:
      strategy === 'self'
        ? {}
        : Object.fromEntries(kept.map((id) => [id, 'ai'] as const)),
    reviewed:
      strategy === 'aiReviewed'
        ? kept.filter((id) => !hasFeaturedHunt || id !== 'journey')
        : [],
    featuredReview:
      !hasFeaturedHunt || strategy === 'self'
        ? 'pending'
        : strategy === 'aiReviewed'
          ? 'found'
          : 'skipped',
    layers: [...layers],
  };
}

describe('scenario balance (§8.2)', () => {
  it('B1: every feature and layer exceeds the budget even with the cheapest executor per feature', () => {
    for (const strategy of strategies) {
      expect(
        hoursUsed(atPreflight([...OPTIONAL_FEATURE_IDS], strategy, LAYER_IDS)),
      ).toBeGreaterThan(BUDGET_HOURS);
    }

    const cheapest = atPreflight([...OPTIONAL_FEATURE_IDS], 'self', LAYER_IDS);
    for (const feature of FEATURES) {
      cheapest.executors[feature.id] =
        feature.hours.ai < feature.hours.self ? 'ai' : 'self';
    }
    expect(hoursUsed(cheapest)).toBeGreaterThan(BUDGET_HOURS);
  });

  it('B2: some feasible run with at least two optional features has zero findings', () => {
    let feasible = false;
    const optionalSubsets = subsets(OPTIONAL_FEATURE_IDS);
    const layerSubsets = subsets(LAYER_IDS);
    expect(optionalSubsets).toHaveLength(64);
    for (const optional of optionalSubsets) {
      for (const strategy of strategies) {
        for (const layers of layerSubsets) {
          const run = atPreflight(optional, strategy, layers);
          if (
            optional.length >= 2 &&
            hoursUsed(run) <= BUDGET_HOURS &&
            predictedFindings(run).length === 0
          ) {
            expect(canAdvance(run, 'day3').allowed).toBe(true);
            feasible = true;
          }
        }
      }
    }
    expect(feasible).toBe(true);
  });

  it('B3: all-self mandatory and the two cheapest optional features leave room for quality', () => {
    const cheapestOptions = [...OPTIONAL_FEATURE_IDS]
      .sort(
        (left, right) =>
          FEATURE_BY_ID[left].hours.self - FEATURE_BY_ID[right].hours.self,
      )
      .slice(0, 2);
    expect(cheapestOptions).toHaveLength(2);
    expect(
      LAYER_IDS.some(
        (layer) =>
          hoursUsed(atPreflight(cheapestOptions, 'self', [layer])) <=
          BUDGET_HOURS,
      ),
    ).toBe(true);
  });

  it('B4: no choice of quality layers hides the mandatory AI defects when none are reviewed', () => {
    for (const layers of subsets(LAYER_IDS)) {
      const findings = predictedFindings(atPreflight([], 'ai', layers));
      const activeDefectFindings = findings.filter(
        (finding) => finding.source.kind === 'defect',
      );
      expect(activeDefectFindings.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('B5: the placeholder MY_WEEK is valid, normalized and feasible', () => {
    expect(MY_WEEK_FINAL).toBe(false);
    expect(RunStateSchema.safeParse(MY_WEEK).success).toBe(true);
    expect(normalize(MY_WEEK)).toEqual(MY_WEEK);
    expect(MY_WEEK.mode).toBe('myWeek');
    expect(MY_WEEK.step).toBe('finale');
    expect(MY_WEEK.kept).toEqual(
      expect.arrayContaining([...MANDATORY_FEATURE_IDS]),
    );
    expect(hoursUsed(MY_WEEK)).toBeLessThanOrEqual(BUDGET_HOURS);
    for (const step of ['day1', 'day2', 'day3'] as const) {
      expect(canAdvance(MY_WEEK, step).allowed).toBe(true);
    }
  });

  it('B6: review cost leaves stack and share reasonable to do yourself', () => {
    expect(SELF_REASONABLE).toEqual(['stack', 'share']);
    for (const feature of FEATURES) {
      const reviewedAi = feature.hours.ai + feature.aiFailure.reviewHours;
      if (SELF_REASONABLE.includes(feature.id)) {
        expect(reviewedAi, feature.id).toBeGreaterThanOrEqual(
          feature.hours.self,
        );
      } else {
        expect(reviewedAi, feature.id).toBeLessThan(feature.hours.self);
      }
    }
  });
});
