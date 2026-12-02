import { LineCounter, parseDocument } from 'yaml';
import type { z } from 'zod';
import { aggregateSessions, type EvidenceAggregates } from './aggregate';
import { extractFencedBlocks, lineOfKey } from './extract';
import { extractNarrative, type NarrativeBlock } from './narrative';
import { checkEvidenceRules, checkRequiredFields } from './rules';
import { DecisionRecordSchema, WorklogSessionSchema } from './schema';
import type {
  DecisionRecord,
  EvidenceIssue,
  FencedBlock,
  Located,
  Mode,
  WorklogSession,
} from './types';

export interface EvidenceSource {
  file: string;
  /** `null` when the file does not exist (SPEC §8.4: never blocks the build). */
  text: string | null;
}

export interface ParsedEvidence {
  sessions: WorklogSession[];
  decisions: DecisionRecord[];
  aggregates: EvidenceAggregates;
  narrative: NarrativeBlock[];
  /** Sorted by file, then line. */
  issues: EvidenceIssue[];
}

function yamlValue(block: FencedBlock): {
  value: unknown;
  issues: EvidenceIssue[];
} {
  const lineCounter = new LineCounter();
  const document = parseDocument(block.text, {
    lineCounter,
    prettyErrors: false,
  });
  if (document.errors.length === 0)
    return { value: document.toJS(), issues: [] };
  return {
    value: undefined,
    issues: document.errors.map((error) => ({
      severity: 'error',
      code: 'yaml-syntax',
      message: `\`${block.kind}\` block is not valid YAML: ${error.message.split('\n')[0]}`,
      file: block.file,
      // Offsets are exact; `linePos` is only filled in with prettyErrors.
      line: block.contentLine + lineCounter.linePos(error.pos[0]).line - 1,
    })),
  };
}

function schemaIssues(
  block: FencedBlock,
  value: unknown,
  error: z.ZodError,
): EvidenceIssue[] {
  const id =
    typeof value === 'object' && value && 'id' in value
      ? String((value as { id: unknown }).id)
      : '?';
  return error.issues.map((issue) => {
    const field = issue.path.map(String).join('.');
    const key = String(issue.path[0] ?? '');
    const unknown = issue.code === 'unrecognized_keys' ? issue.keys : [];
    return {
      severity: 'error',
      code: 'schema',
      message: unknown.length
        ? `\`${id}\`: unknown field ${unknown.map((k) => `\`${k}\``).join(', ')}`
        : `\`${id}\`: \`${field || block.kind}\` ${issue.message}`,
      file: block.file,
      line: lineOfKey(block, unknown[0] ?? key),
    };
  });
}

/**
 * The full evidence pipeline of SPEC §10.4:
 * fenced blocks → YAML → required fields → zod → cross-record rules →
 * aggregates (actual recorded time only).
 *
 * `lenient` (build) and `strict` (submission gate) differ only in the soft
 * rules of `checkEvidenceRules`. Structural problems are errors in both, and
 * an invalid block is left out of the output rather than guessed.
 */
export function parseEvidence(
  {
    worklog,
    decisions,
  }: { worklog: EvidenceSource; decisions: EvidenceSource },
  { mode, fileExists }: { mode: Mode; fileExists: (path: string) => boolean },
): ParsedEvidence {
  const issues: EvidenceIssue[] = [];
  const sessions: Located<WorklogSession>[] = [];
  const decisionRecords: Located<DecisionRecord>[] = [];

  for (const source of [worklog, decisions]) {
    if (source.text === null) {
      issues.push({
        severity: mode === 'strict' ? 'error' : 'warning',
        code: 'missing-file',
        message: `\`${source.file}\` does not exist; no evidence was read from it`,
        file: source.file,
        line: 0,
      });
      continue;
    }
    const extracted = extractFencedBlocks(source.text, source.file);
    issues.push(...extracted.issues);
    for (const block of extracted.blocks) {
      const { value, issues: yamlIssues } = yamlValue(block);
      issues.push(...yamlIssues);
      if (yamlIssues.length) continue;
      const missing = checkRequiredFields(block, value);
      issues.push(...missing);
      if (missing.length) continue;
      if (block.kind === 'worklog') {
        const result = WorklogSessionSchema.safeParse(value);
        if (result.success) sessions.push({ block, data: result.data });
        else issues.push(...schemaIssues(block, value, result.error));
      } else {
        const result = DecisionRecordSchema.safeParse(value);
        if (result.success) decisionRecords.push({ block, data: result.data });
        else issues.push(...schemaIssues(block, value, result.error));
      }
    }
  }

  issues.push(
    ...checkEvidenceRules(
      {
        sessions,
        decisions: decisionRecords,
        worklogMarkdown: { file: worklog.file, text: worklog.text ?? '' },
      },
      { mode, fileExists },
    ),
  );

  const sessionData = sessions.map(({ data }) => data);
  return {
    sessions: sessionData,
    decisions: decisionRecords.map(({ data }) => data),
    aggregates: aggregateSessions(sessionData),
    narrative: extractNarrative(worklog.text ?? ''),
    issues: issues.sort(
      (a, b) => a.file.localeCompare(b.file) || a.line - b.line,
    ),
  };
}

export const formatIssue = (issue: EvidenceIssue) =>
  `${issue.file}:${issue.line} ${issue.severity} [${issue.code}] ${issue.message}`;
