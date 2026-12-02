import { z } from 'zod';
import { RunStateSchema } from '../content/schema';
import { normalize } from '../engine/normalize';
import { createRun } from '../engine/presets';
import {
  FEATURE_IDS,
  LAYER_IDS,
  type FeatureId,
  type FindingKey,
  type LayerId,
  type RunState,
  type StepId,
} from '../engine/types';

// V1 indexes are part of the wire format. Keep them stable if the catalogue changes.
const featureIds = [
  'chat',
  'comparison',
  'core',
  'darkTheme',
  'english',
  'journey',
  'onboarding',
  'scene3d',
  'share',
  'sound',
  'stack',
  'workflow',
] as const satisfies readonly FeatureId[];
const layerIds = [
  'a11y',
  'design',
  'mobile',
  'motion',
  'tests',
] as const satisfies readonly LayerId[];
const stepIds = [
  'intro',
  'day1',
  'day2',
  'day3',
  'day4',
  'day5',
  'finale',
] as const satisfies readonly StepId[];
const findingIds = [
  ...featureIds.map((id) => `defect:${id}`),
  ...layerIds.map((id) => `missingLayer:${id}`),
];

const index = (length: number) =>
  z
    .number()
    .int()
    .min(0)
    .max(length - 1);
const indexList = (length: number) => z.array(index(length)).max(length);
const packedSchema = z.strictObject({
  m: z.enum(['play', 'myWeek']),
  s: z.enum(stepIds),
  f: z.enum(stepIds),
  k: indexList(featureIds.length),
  e: z
    .array(z.tuple([index(featureIds.length), z.enum(['self', 'ai'])]))
    .max(featureIds.length),
  r: indexList(featureIds.length),
  h: z.enum(['pending', 'found', 'skipped']),
  l: indexList(layerIds.length),
  d: indexList(featureIds.length),
  a: indexList(findingIds.length),
  p: z.boolean(),
});

export const MAX_RUN_TOKEN_LENGTH = 900;
const alphabet = /^[A-Za-z0-9_-]+$/;
const indexes = <Id extends string>(
  ids: readonly Id[],
  values: readonly Id[],
) => ids.flatMap((id, i) => (values.includes(id) ? [i] : []));

// Restore engine order before normalize compares the plan to its canonical form.
function decodeInEngineOrder<Id extends string>(
  values: number[],
  wireIds: readonly Id[],
  engineIds: readonly Id[],
): Id[] {
  return values
    .map((index) => wireIds[index]!)
    .sort((a, b) => engineIds.indexOf(a) - engineIds.indexOf(b));
}

/** v1 fields: mode, step, furthest, kept, executors, reviewed, hunt, layers, fixes, accepted, preflight. */
export function encodeRun(state: RunState): string {
  const packed: z.infer<typeof packedSchema> = {
    m: state.mode,
    s: state.step,
    f: state.furthest,
    k: indexes(featureIds, state.kept),
    e: featureIds.flatMap((id, i) => {
      const executor = state.executors[id];
      return executor ? [[i, executor]] : [];
    }),
    r: indexes(featureIds, state.reviewed),
    h: state.featuredReview,
    l: indexes(layerIds, state.layers),
    d: indexes(featureIds, state.fixedDefects),
    a: indexes<FindingKey>(findingIds, state.accepted),
    p: state.preflightRun,
  };
  // The packed JSON is ASCII: it uses the fixed enums above and numeric indexes.
  return `v1.${btoa(JSON.stringify(packed)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

export type DecodedRun = { state: RunState; invalid: boolean };

export function decodeRun(value: string | null): DecodedRun {
  if (value === null) return { state: createRun(), invalid: false };
  const invalid = (): DecodedRun => ({ state: createRun(), invalid: true });
  if (!value.startsWith('v1.') || value.length > MAX_RUN_TOKEN_LENGTH)
    return invalid();
  const payload = value.slice(3);
  if (!alphabet.test(payload)) return invalid();

  try {
    const raw: unknown = JSON.parse(
      atob(payload.replace(/-/g, '+').replace(/_/g, '/')),
    );
    const result = packedSchema.safeParse(raw);
    if (!result.success) return invalid();
    const { m, s, f, k, e, r, h, l, d, a, p } = result.data;
    // The packed schema bounds every index against its table length.
    const expanded = RunStateSchema.safeParse({
      v: 1,
      mode: m,
      step: s,
      furthest: f,
      kept: decodeInEngineOrder(k, featureIds, FEATURE_IDS),
      executors: Object.fromEntries(
        e.map(([id, executor]) => [featureIds[id]!, executor]),
      ),
      reviewed: decodeInEngineOrder(r, featureIds, FEATURE_IDS),
      featuredReview: h,
      layers: decodeInEngineOrder(l, layerIds, LAYER_IDS),
      fixedDefects: decodeInEngineOrder(d, featureIds, FEATURE_IDS),
      accepted: a.map((id) => findingIds[id]!),
      preflightRun: p,
    });
    return expanded.success
      ? { state: normalize(expanded.data), invalid: false }
      : invalid();
  } catch {
    return invalid();
  }
}

const isRunField = (field: string) =>
  field === 'run' || field.startsWith('run=');

export function hasRunQuery(query: string): boolean {
  return query.split('&').some(isRunField);
}

const opaqueQueryFields = (query: string) =>
  query ? query.split('&').filter((field) => !isRunField(field)) : [];

export function withoutRunQuery(query: string): string {
  return opaqueQueryFields(query).join('&');
}

export function decodeRunQuery(query: string): DecodedRun {
  const fields = query.split('&').filter(isRunField);
  if (fields.length === 0) return decodeRun(null);
  return decodeRun(fields.length === 1 ? fields[0]!.slice(4) : '');
}

export function withRunQuery(query: string, state: RunState): string {
  return [...opaqueQueryFields(query), `run=${encodeRun(state)}`].join('&');
}
