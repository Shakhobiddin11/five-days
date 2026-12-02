/**
 * Evidence records parsed from AI_WORKLOG.md and DECISIONS.md (SPEC §10.2–10.3).
 *
 * These are the shapes *after* YAML parsing and schema validation
 * (`schema.ts` checks at compile time that validated data fits them).
 */

export type WorklogActor = 'me' | 'chatgpt' | 'codex' | 'claude-code';

export type WorklogPhase =
  | 'concept'
  | 'spec'
  | 'setup'
  | 'content'
  | 'engine'
  | 'preview'
  | 'screens'
  | 'qa-checks'
  | 'evidence'
  | 'polish'
  | 'testing'
  | 'release';

export interface TokenReport {
  input: number | null;
  output: number | null;
  total: number | null;
  source: 'tool-reported' | 'unavailable';
}

export interface WorklogSession {
  id: string;
  date: string;
  phase: WorklogPhase;
  actor: WorklogActor;
  task: string;
  outcome: string;
  provenance: 'real';
  durationMin?: number | null;
  estimated?: boolean;
  model?: string | null;
  extensions?: string[];
  context?: string | null;
  prompt?: string | null;
  promptFile?: string | null;
  key?: boolean;
  aiErrors?: string[];
  myChanges?: string[];
  verification?: string[];
  tokens?: TokenReport | null;
  commits?: string[];
}

export interface DecisionRecord {
  id: string;
  date: string;
  title: string;
  decision: string;
  reason: string;
  alternatives?: string[];
  feature?: string;
  kept?: boolean;
  evidence?: string[];
}

export type BlockKind = 'worklog' | 'decision';

/** A fenced block as found in a Markdown file, before YAML parsing. */
export interface FencedBlock {
  kind: BlockKind;
  file: string;
  /** 1-based line of the opening fence. */
  fenceLine: number;
  /** 1-based line of the first content line. */
  contentLine: number;
  /** Raw block content, without fences, `\n`-separated. */
  text: string;
}

export type Mode = 'lenient' | 'strict';

export interface EvidenceIssue {
  severity: 'error' | 'warning';
  code:
    | 'unterminated-fence'
    | 'unterminated-comment'
    | 'malformed-fence'
    | 'missing-file'
    | 'yaml-syntax'
    | 'schema'
    | 'missing-field'
    | 'duplicate-id'
    | 'todo'
    | 'missing-prompt-file'
    | 'unknown-reference';
  message: string;
  file: string;
  line: number;
}

/** A parsed record together with the block it came from (for line numbers). */
export interface Located<T> {
  block: FencedBlock;
  data: T;
}
