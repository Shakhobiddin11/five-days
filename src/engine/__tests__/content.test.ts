import { describe, expect, it } from 'vitest';
import { FEATURED_CASE } from '../../content/featuredCase.ru';
import {
  BUDGET_HOURS,
  FEATURE_BY_ID,
  FEATURES,
  LAYERS,
  MANDATORY_FEATURE_IDS,
  SELF_REASONABLE,
} from '../../content/scenario.ru';
import {
  FeatureSchema,
  ScenarioSchema,
  scenarioEvidenceIssues,
} from '../../content/schema';
import type { Feature, FeaturedCase } from '../types';

const scenario = {
  budgetHours: BUDGET_HOURS,
  features: FEATURES,
  layers: LAYERS,
  selfReasonable: SELF_REASONABLE,
  featuredCase: FEATURED_CASE,
};

describe('scenario validation', () => {
  it('includes the required catalogue, modeled costs, and sourced featured code case', () => {
    expect(ScenarioSchema.safeParse(scenario).success).toBe(true);
    expect(
      scenarioEvidenceIssues(scenario, new Set(['s-2026-12-02-06'])),
    ).toEqual([]);
    expect(BUDGET_HOURS).toBe(30);
    expect(MANDATORY_FEATURE_IDS).toEqual([
      'core',
      'journey',
      'workflow',
      'stack',
      'comparison',
      'share',
    ]);
    expect(
      FEATURES.reduce((hours, feature) => hours + feature.hours.self, 0),
    ).toBe(41.5);
    expect(
      FEATURES.reduce((hours, feature) => hours + feature.hours.ai, 0),
    ).toBe(17);
    expect(LAYERS.reduce((hours, layer) => hours + layer.hours, 0)).toBe(14);
    expect(FEATURED_CASE).toMatchObject({ provenance: 'real', kind: 'code' });
    const correct = FEATURED_CASE.hotspots?.find((spot) => spot.correct);
    expect(correct?.lines).toEqual({ from: 6, to: 6 });
    expect(FEATURED_CASE.code?.text.split('\n')[5]).toBe(
      "    navigate('finale');",
    );
    expect(FEATURE_BY_ID.journey.aiFailure.provenance).toBe('model');
    expect(FEATURE_BY_ID.journey.aiFailure.check).toBe('tapTarget');
  });

  it('rejects duplicate IDs, fractional costs outside half hours, and fixes no pricier than reviews', () => {
    const core = FEATURE_BY_ID.core;
    const duplicate = [...FEATURES.slice(1), FEATURE_BY_ID.journey];
    expect(
      ScenarioSchema.safeParse({ ...scenario, features: duplicate }).success,
    ).toBe(false);
    expect(
      FeatureSchema.safeParse({ ...core, hours: { ...core.hours, ai: 1.25 } })
        .success,
    ).toBe(false);
    expect(
      FeatureSchema.safeParse({
        ...core,
        aiFailure: { ...core.aiFailure, fixHours: core.aiFailure.reviewHours },
      }).success,
    ).toBe(false);
    expect(
      FeatureSchema.safeParse({
        ...core,
        aiFailure: { ...core.aiFailure, defect: 'journeyDefect' },
      }).success,
    ).toBe(false);
  });

  it('reports absent and unknown evidence IDs separately from the schema', () => {
    const core: Feature = {
      ...FEATURE_BY_ID.core,
      aiFailure: { ...FEATURE_BY_ID.core.aiFailure, provenance: 'real' },
    };
    const featuredCase: FeaturedCase = {
      ...FEATURED_CASE,
      provenance: 'real',
      kind: 'reviewLog',
      evidenceId: 's-unknown',
    };
    const knownEvidence = new Set(['s-present']);

    expect(FeatureSchema.safeParse(core).success).toBe(true);
    expect(
      scenarioEvidenceIssues({ features: [core], featuredCase }, knownEvidence),
    ).toHaveLength(2);
    expect(
      scenarioEvidenceIssues(
        {
          features: [
            {
              ...core,
              aiFailure: { ...core.aiFailure, evidenceId: 's-present' },
            },
          ],
          featuredCase: { ...featuredCase, evidenceId: 's-present' },
        },
        knownEvidence,
      ),
    ).toEqual([]);
  });
});
