import { aggregateSessions, type EvidenceAggregates } from './aggregate';
import type { NarrativeBlock } from './narrative';
import type { ParsedEvidence } from './parse';
import type { DecisionRecord, WorklogSession } from './types';

/** A session as shown to visitors. Placeholders are removed, never filled in. */
export type PublicSession = WorklogSession & {
  aiErrors: string[];
  myChanges: string[];
  verification: string[];
  extensions: string[];
  commits: string[];
  /** True only when `promptFile` exists in the repository at build time. */
  promptFileExists: boolean;
};

/** Shape of `src/content/generated/evidence.json`. */
export interface PublicEvidence {
  version: 1;
  sessions: PublicSession[];
  decisions: DecisionRecord[];
  aggregates: EvidenceAggregates;
  narrative: NarrativeBlock[];
  /** Lenient-build issue counts; the strict gate is `validate:submission`. */
  issues: { errors: number; warnings: number };
}

const TODO = /\bTODO\b/;
const keepText = (value: string | null | undefined) =>
  value && !TODO.test(value) ? value : null;
const keepItems = (values: readonly string[] | undefined) =>
  (values ?? []).filter((value) => !TODO.test(value));

/**
 * A decision whose title, decision, reason or feature link is still an owner
 * placeholder is unfinished: it is left out entirely, so the finale and the
 * Workflow screen can never present it as real evidence. Placeholder items
 * in its lists are dropped as for sessions.
 */
export function publicDecisions(
  decisions: readonly DecisionRecord[],
): DecisionRecord[] {
  return decisions
    .filter(
      (d) =>
        ![d.title, d.decision, d.reason, d.feature ?? ''].some((text) =>
          TODO.test(text),
        ),
    )
    .map((d) => ({
      ...d,
      alternatives: keepItems(d.alternatives),
      evidence: keepItems(d.evidence),
    }));
}

/**
 * Visitor-facing evidence. An owner placeholder (anything containing `TODO`)
 * is dropped from lists and turned into `null` in text fields, so the site
 * shows "нет данных" instead of a reminder note. Aggregates are recomputed on
 * the cleaned sessions so counts match what is shown. Narrative blocks are
 * already free of comments and fenced blocks; paragraphs and table cells that
 * still contain a TODO are left out too.
 */
export function toPublicEvidence(
  parsed: ParsedEvidence,
  fileExists: (path: string) => boolean,
): PublicEvidence {
  const sessions = parsed.sessions.map((session): PublicSession => ({
    ...session,
    model: keepText(session.model),
    context: keepText(session.context),
    prompt: keepText(session.prompt),
    promptFile: keepText(session.promptFile),
    promptFileExists: Boolean(
      session.promptFile && fileExists(session.promptFile),
    ),
    aiErrors: keepItems(session.aiErrors),
    myChanges: keepItems(session.myChanges),
    verification: keepItems(session.verification),
    extensions: keepItems(session.extensions),
    commits: keepItems(session.commits),
  }));
  const narrative = parsed.narrative.map((block) => ({
    ...block,
    paragraphs: block.paragraphs.filter((text) => !TODO.test(text)),
    items: block.items.filter((text) => !TODO.test(text)),
    table: block.table.map((row) =>
      row.map((cell) => (TODO.test(cell) ? '' : cell)),
    ),
  }));
  return {
    version: 1,
    sessions,
    decisions: publicDecisions(parsed.decisions),
    aggregates: aggregateSessions(sessions),
    narrative,
    issues: {
      errors: parsed.issues.filter((i) => i.severity === 'error').length,
      warnings: parsed.issues.filter((i) => i.severity === 'warning').length,
    },
  };
}
