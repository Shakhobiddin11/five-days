/**
 * Independent evidence-parser core (SPEC §10, P6).
 *
 * Pipeline (`parseEvidence`): extractFencedBlocks → YAML (`yaml`) →
 * checkRequiredFields → zod (`schema.ts`) → checkEvidenceRules →
 * aggregateSessions. Run by scripts/build-evidence.ts (lenient) and
 * scripts/validate-submission.ts (strict). The app reads only the generated
 * JSON (`src/content/evidence.ts`), never this module, so `yaml` stays out of
 * the bundle.
 */
export * from './types';
export {
  extractFencedBlocks,
  extractNarrativeSections,
  lineOfKey,
  scanMarkdown,
  type LineRole,
  type MarkdownScan,
  type NarrativeSection,
  type ScannedFence,
} from './extract';
export {
  REQUIRED_DECISION_FIELDS,
  REQUIRED_SESSION_FIELDS,
  checkEvidenceRules,
  checkRequiredFields,
} from './rules';
export { aggregateSessions, type EvidenceAggregates } from './aggregate';
export {
  DecisionRecordSchema,
  TokenReportSchema,
  WORKLOG_ACTORS,
  WORKLOG_PHASES,
  WorklogSessionSchema,
} from './schema';
export { extractNarrative, type NarrativeBlock } from './narrative';
export {
  formatIssue,
  parseEvidence,
  type EvidenceSource,
  type ParsedEvidence,
} from './parse';
