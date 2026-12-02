import { z } from 'zod';
import type { DecisionRecord, WorklogSession } from './types';

/** SPEC §10.2 enums. */
export const WORKLOG_ACTORS = [
  'me',
  'chatgpt',
  'codex',
  'claude-code',
] as const;
export const WORKLOG_PHASES = [
  'concept',
  'spec',
  'setup',
  'content',
  'engine',
  'preview',
  'screens',
  'qa-checks',
  'evidence',
  'polish',
  'testing',
  'release',
] as const;

const text = z.string().trim().min(1);
const optionalText = z.string().nullable().optional();
/**
 * SPEC §10.2: a calendar date (`2026-12-03`) or a start time with its zone
 * (`2026-12-03T10:40+03:00`, `…Z`). A time without a zone is ambiguous and
 * rejected; impossible dates such as `2026-02-30` are rejected too.
 */
const DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})(?:T([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/;
const isoDate = z.string().refine((value) => {
  const match = DATE_TIME.exec(value);
  if (!match) return false;
  const [year, month, day] = [match[1], match[2], match[3]].map(Number);
  const date = new Date(Date.UTC(year!, month! - 1, day!));
  return date.getUTCMonth() === month! - 1 && date.getUTCDate() === day;
}, 'expected YYYY-MM-DD or YYYY-MM-DDTHH:MM with a zone (Z or ±HH:MM)');
/** Optional fields may also be written as `null` (SPEC §10.2); null → absent. */
const nullable = <T extends z.ZodType>(schema: T) =>
  schema
    .nullable()
    .optional()
    .transform((value) => value ?? undefined);
/** Lists may be written as `[]`, omitted, or left `null`; all mean "none". */
const list = z
  .array(text)
  .nullable()
  .optional()
  .transform((value) => value ?? []);
const count = z.number().int().nonnegative().nullable();

/**
 * Tokens are honest by construction (SPEC §0.1): `unavailable` must not carry
 * numbers, and `tool-reported` must carry at least one.
 */
export const TokenReportSchema = z
  .strictObject({
    input: count,
    output: count,
    total: count,
    source: z.enum(['tool-reported', 'unavailable']),
  })
  .superRefine((tokens, context) => {
    const numbers = [tokens.input, tokens.output, tokens.total];
    if (tokens.source === 'unavailable' && numbers.some((n) => n !== null))
      context.addIssue({
        code: 'custom',
        message: '`source: unavailable` must not report token numbers',
      });
    if (tokens.source === 'tool-reported' && numbers.every((n) => n === null))
      context.addIssue({
        code: 'custom',
        message: '`source: tool-reported` needs at least one number',
      });
  });

export const WorklogSessionSchema = z.strictObject({
  id: z.string().regex(/^s-[a-z0-9-]+$/, 'expected an id like s-2026-12-02-01'),
  date: isoDate,
  phase: z.enum(WORKLOG_PHASES),
  actor: z.enum(WORKLOG_ACTORS),
  task: text,
  outcome: text,
  provenance: z.literal('real'),
  durationMin: z.number().int().positive().nullable().optional(),
  estimated: nullable(z.boolean()),
  model: optionalText,
  extensions: list,
  context: optionalText,
  prompt: optionalText,
  promptFile: optionalText,
  key: nullable(z.boolean()),
  aiErrors: list,
  myChanges: list,
  verification: list,
  tokens: TokenReportSchema.nullable().optional(),
  commits: list,
});

export const DecisionRecordSchema = z.strictObject({
  id: z.string().regex(/^D-\d{3,}$/, 'expected an id like D-001'),
  date: isoDate,
  title: text,
  decision: text,
  reason: text,
  alternatives: list,
  feature: nullable(z.string()),
  kept: nullable(z.boolean()),
  evidence: list,
});

// Compile-time guarantee that validated data fits the parser's record types.
type Fits<T, U extends T> = U;
export type ParsedSession = Fits<
  WorklogSession,
  z.output<typeof WorklogSessionSchema>
>;
export type ParsedDecision = Fits<
  DecisionRecord,
  z.output<typeof DecisionRecordSchema>
>;
