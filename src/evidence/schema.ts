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
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected YYYY-MM-DD');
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
  estimated: z.boolean().optional(),
  model: optionalText,
  extensions: list,
  context: optionalText,
  prompt: optionalText,
  promptFile: optionalText,
  key: z.boolean().optional(),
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
  feature: z.string().optional(),
  kept: z.boolean().optional(),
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
