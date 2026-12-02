import { extractNarrativeSections, lineOfKey } from './extract';
import type {
  DecisionRecord,
  EvidenceIssue,
  FencedBlock,
  Located,
  Mode,
  WorklogSession,
} from './types';

/** SPEC §10.2: required worklog fields. Missing ones fail in every mode. */
export const REQUIRED_SESSION_FIELDS = [
  'id',
  'date',
  'phase',
  'actor',
  'task',
  'outcome',
  'provenance',
] as const;

/** SPEC §10.3: fields every decision block carries. */
export const REQUIRED_DECISION_FIELDS = [
  'id',
  'date',
  'title',
  'decision',
  'reason',
] as const;

const TODO = /\bTODO\b/;

/** Soft rules warn while developing and fail the submission gate (SPEC §8.4). */
const soft = (mode: Mode): EvidenceIssue['severity'] =>
  mode === 'strict' ? 'error' : 'warning';

const isBlank = (value: unknown) =>
  value === undefined ||
  value === null ||
  (typeof value === 'string' && value.trim() === '');

/**
 * Structural check on a parsed-but-unvalidated YAML value. Intended to run
 * before (or alongside) schema validation so the message names the field and
 * the block line.
 */
export function checkRequiredFields(
  block: FencedBlock,
  value: unknown,
): EvidenceIssue[] {
  const required =
    block.kind === 'worklog'
      ? REQUIRED_SESSION_FIELDS
      : REQUIRED_DECISION_FIELDS;
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return [
      {
        severity: 'error',
        code: 'missing-field',
        message: `\`${block.kind}\` block is not a key/value mapping`,
        file: block.file,
        line: block.fenceLine,
      },
    ];
  }
  const record = value as Record<string, unknown>;
  return required
    .filter((field) => isBlank(record[field]))
    .map((field) => ({
      severity: 'error' as const,
      code: 'missing-field' as const,
      message: `\`${block.kind}\` block is missing required field \`${field}\``,
      file: block.file,
      line: block.fenceLine,
    }));
}

export interface RuleInput {
  sessions: Located<WorklogSession>[];
  decisions: Located<DecisionRecord>[];
  /** AI_WORKLOG.md source, for TODO checks in narrative sections 1–8. */
  worklogMarkdown?: { file: string; text: string };
}

export interface RuleOptions {
  mode: Mode;
  /** Resolves a repository-relative path; injected to keep this module pure. */
  fileExists: (path: string) => boolean;
}

function duplicateIds<T extends { id: string }>(
  records: Located<T>[],
  label: string,
): EvidenceIssue[] {
  const seen = new Map<string, Located<T>>();
  const issues: EvidenceIssue[] = [];
  for (const record of records) {
    const first = seen.get(record.data.id);
    if (first) {
      issues.push({
        severity: 'error',
        code: 'duplicate-id',
        message: `duplicate ${label} id \`${record.data.id}\` (first at ${first.block.file}:${first.block.fenceLine})`,
        file: record.block.file,
        line: lineOfKey(record.block, 'id'),
      });
    } else {
      seen.set(record.data.id, record);
    }
  }
  return issues;
}

function todoLines(block: FencedBlock, mode: Mode): EvidenceIssue[] {
  return block.text.split('\n').flatMap((line, index) =>
    TODO.test(line)
      ? [
          {
            severity: soft(mode),
            code: 'todo' as const,
            message: `TODO left in \`${block.kind}\` block: ${line.trim()}`,
            file: block.file,
            line: block.contentLine + index,
          },
        ]
      : [],
  );
}

/**
 * Cross-record rules of SPEC §8.4 / §10.4 on validated records.
 *
 * Errors in every mode: duplicate ids.
 * Warnings in `lenient`, errors in `strict`: `TODO` anywhere in a block
 * (values and YAML comments), `TODO` in narrative sections 1–8, a
 * `promptFile` that doesn't exist, a decision `evidence` id that matches no
 * worklog session.
 */
export function checkEvidenceRules(
  { sessions, decisions, worklogMarkdown }: RuleInput,
  { mode, fileExists }: RuleOptions,
): EvidenceIssue[] {
  const issues: EvidenceIssue[] = [
    ...duplicateIds(sessions, 'worklog session'),
    ...duplicateIds(decisions, 'decision'),
  ];

  for (const { block } of [...sessions, ...decisions])
    issues.push(...todoLines(block, mode));

  for (const { block, data } of sessions) {
    if (data.promptFile && !fileExists(data.promptFile)) {
      issues.push({
        severity: soft(mode),
        code: 'missing-prompt-file',
        message: `promptFile \`${data.promptFile}\` of \`${data.id}\` does not exist`,
        file: block.file,
        line: lineOfKey(block, 'promptFile'),
      });
    }
  }

  const sessionIds = new Set(sessions.map(({ data }) => data.id));
  for (const { block, data } of decisions) {
    for (const reference of data.evidence ?? []) {
      if (!sessionIds.has(reference)) {
        issues.push({
          severity: soft(mode),
          code: 'unknown-reference',
          message: `decision \`${data.id}\` references unknown worklog session \`${reference}\``,
          file: block.file,
          line: lineOfKey(block, 'evidence'),
        });
      }
    }
  }

  if (worklogMarkdown) {
    for (const section of extractNarrativeSections(worklogMarkdown.text)) {
      if (section.number < 1 || section.number > 8) continue;
      section.lines.forEach((line, index) => {
        if (TODO.test(line))
          issues.push({
            severity: soft(mode),
            code: 'todo',
            message: `TODO left in narrative section ${section.number} (${section.title})`,
            file: worklogMarkdown.file,
            line: section.line + 1 + index,
          });
      });
    }
  }

  return issues.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}
