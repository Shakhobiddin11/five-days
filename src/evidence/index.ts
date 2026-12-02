/**
 * Independent evidence-parser core (SPEC §10, P6).
 *
 * Pure and dependency-free. Integration (pending, see PR notes):
 *   extractFencedBlocks → YAML parse (`yaml`) → checkRequiredFields
 *   → zod schema (`zod`) → checkEvidenceRules → aggregateSessions
 *   → scripts/build-evidence.ts (lenient) / scripts/validate-submission.ts (strict)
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
