import * as z from 'zod';
import {
  AI_TOOLS,
  CHECK_IDS,
  EXECUTORS,
  FEATURE_IDS,
  FEATURED_REVIEWS,
  LAYER_IDS,
  PREVIEW_BLOCK_IDS,
  PROVENANCES,
  STEP_IDS,
} from '../engine/types';
import type { Feature, FeaturedCase, Layer, RunState } from '../engine/types';

// Zod probes eval when constructing object schemas. The app's CSP forbids it.
z.config({ jitless: true });

const featureIdSchema = z.enum(FEATURE_IDS);
const layerIdSchema = z.enum(LAYER_IDS);
const stepIdSchema = z.enum(STEP_IDS);
const executorSchema = z.enum(EXECUTORS);
const checkIdSchema = z.enum(CHECK_IDS);
const defectIdSchema = z.templateLiteral([featureIdSchema, 'Defect']);
const featureIdsSchema = z.array(featureIdSchema).max(FEATURE_IDS.length);
const layerIdsSchema = z.array(layerIdSchema).max(LAYER_IDS.length);

export const FindingKeySchema = z.union([
  z.templateLiteral(['defect:', featureIdSchema]),
  z.templateLiteral(['missingLayer:', layerIdSchema]),
]);

// Let normalization reconcile stale but structurally valid saved choices.
export const RunStateSchema = z.strictObject({
  v: z.literal(1),
  mode: z.enum(['play', 'myWeek']),
  step: stepIdSchema,
  furthest: stepIdSchema,
  kept: featureIdsSchema,
  executors: z.partialRecord(featureIdSchema, executorSchema),
  reviewed: featureIdsSchema,
  featuredReview: z.enum(FEATURED_REVIEWS),
  layers: layerIdsSchema,
  fixedDefects: featureIdsSchema,
  accepted: z
    .array(FindingKeySchema)
    .max(FEATURE_IDS.length + LAYER_IDS.length),
  preflightRun: z.boolean(),
}) satisfies z.ZodType<RunState>;

const hoursSchema = z.number().positive().multipleOf(0.5);
const labelSchema = z.string().regex(/^[^\r\n]*\S[^\r\n]*$/u);
const findingCopy = {
  check: checkIdSchema,
  title: labelSchema,
  impact: labelSchema,
};

export const FeatureSchema = z
  .strictObject({
    id: featureIdSchema,
    title: labelSchema,
    summary: labelSchema,
    mandatory: z.boolean(),
    mandatoryReason: labelSchema.optional(),
    hours: z.strictObject({ self: hoursSchema, ai: hoursSchema }),
    aiTool: z.enum(AI_TOOLS),
    aiFailure: z
      .strictObject({
        ...findingCopy,
        defect: defectIdSchema,
        reviewHint: labelSchema,
        reviewHours: hoursSchema,
        fixHours: hoursSchema,
        provenance: z.enum(PROVENANCES),
        evidenceId: labelSchema.optional(),
      })
      .refine((failure) => failure.fixHours > failure.reviewHours, {
        path: ['fixHours'],
        message: 'A defect must cost more to fix than to review.',
      }),
    previewBlock: z.enum(PREVIEW_BLOCK_IDS),
  })
  .refine((feature) => feature.aiFailure.defect === `${feature.id}Defect`, {
    path: ['aiFailure', 'defect'],
    message: 'The defect ID must match the feature ID.',
  })
  .refine((feature) => !feature.mandatory || !!feature.mandatoryReason, {
    path: ['mandatoryReason'],
    message: 'Mandatory features need a reason.',
  }) satisfies z.ZodType<Feature>;

export const LayerSchema = z.strictObject({
  id: layerIdSchema,
  title: labelSchema,
  summary: labelSchema,
  hours: hoursSchema,
  missingFinding: z.strictObject(findingCopy).optional(),
}) satisfies z.ZodType<Layer>;

const percentage = z.number().min(0).max(100);
const lineNumber = z.number().int().positive();
const HotspotSchema = z.strictObject({
  id: labelSchema,
  rect: z
    .strictObject({
      x: percentage,
      y: percentage,
      w: percentage,
      h: percentage,
    })
    .optional(),
  lines: z.strictObject({ from: lineNumber, to: lineNumber }).optional(),
  correct: z.boolean(),
  label: labelSchema,
  explanation: labelSchema,
});

export const FeaturedCaseSchema = z
  .strictObject({
    provenance: z.enum(['real', 'placeholder']),
    kind: z.enum(['visual', 'code', 'reviewLog']),
    evidenceId: labelSchema.optional(),
    screenshot: z
      .strictObject({
        src: labelSchema,
        alt: labelSchema,
        width: lineNumber,
        height: lineNumber,
      })
      .optional(),
    code: z
      .strictObject({ language: labelSchema, text: z.string().min(1) })
      .optional(),
    hotspots: z.array(HotspotSchema).max(4).optional(),
    promptExcerpt: z.string(),
    whatAiDid: z.string(),
    whyProblem: z.string(),
    howFixed: z.string(),
    commitUrl: z.url().optional(),
    defectCheck: checkIdSchema,
  })
  .refine((featured) => {
    if (featured.provenance === 'placeholder' || featured.kind === 'reviewLog')
      return true;

    const hotspots = featured.hotspots ?? [];
    if (
      hotspots.length < 2 ||
      hotspots.filter(({ correct }) => correct).length !== 1
    )
      return false;

    return featured.kind === 'visual'
      ? !!featured.screenshot &&
          hotspots.every(
            ({ rect }) =>
              rect &&
              rect.w > 0 &&
              rect.h > 0 &&
              rect.x + rect.w <= 100 &&
              rect.y + rect.h <= 100,
          )
      : !!featured.code &&
          hotspots.every(({ lines }) => lines && lines.from <= lines.to);
  }, 'A real visual or code case needs its source and one correct hotspot with at least one decoy.') satisfies z.ZodType<FeaturedCase>;

export const ScenarioSchema = z
  .strictObject({
    budgetHours: hoursSchema,
    features: z
      .array(FeatureSchema)
      .length(FEATURE_IDS.length)
      .refine(
        (features) =>
          new Set(features.map(({ id }) => id)).size === FEATURE_IDS.length,
        'The catalogue must contain each feature once.',
      ),
    layers: z
      .array(LayerSchema)
      .length(LAYER_IDS.length)
      .refine(
        (layers) =>
          new Set(layers.map(({ id }) => id)).size === LAYER_IDS.length,
        'The catalogue must contain each quality layer once.',
      ),
    selfReasonable: featureIdsSchema
      .min(2)
      .refine(
        (ids) => new Set(ids).size === ids.length,
        'The list of reasonable self choices must not contain duplicates.',
      ),
    featuredCase: FeaturedCaseSchema,
  })
  .refine(
    ({ features, featuredCase }) =>
      features.find(({ id }) => id === 'journey')?.aiFailure.check ===
      featuredCase.defectCheck,
    {
      path: ['featuredCase', 'defectCheck'],
      message: 'The featured check must match the journey defect.',
    },
  );

export function scenarioEvidenceIssues(
  scenario: { features: readonly Feature[]; featuredCase: FeaturedCase },
  evidenceIds: ReadonlySet<string>,
): string[] {
  const issues: string[] = [];
  for (const { id, aiFailure } of scenario.features) {
    if (
      aiFailure.provenance === 'real' &&
      !evidenceIds.has(aiFailure.evidenceId ?? '')
    ) {
      issues.push(
        `Feature ${id} declares real provenance without a known evidence ID.`,
      );
    }
  }
  const { featuredCase } = scenario;
  if (
    featuredCase.provenance === 'real' &&
    !evidenceIds.has(featuredCase.evidenceId ?? '')
  ) {
    issues.push('The real featured case has no known evidence ID.');
  }
  return issues;
}
