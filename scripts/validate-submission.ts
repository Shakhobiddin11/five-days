import { FEATURED_CASE } from '../src/content/featuredCase.ru';
import { LINKS } from '../src/content/links';
import { formatIssue } from '../src/evidence';
import { MY_WEEK_FINAL } from '../src/engine/presets';
import { parseRepositoryEvidence, scenarioClaimIssues } from './evidence';

// SPEC §8.4: the same evidence parser as the build, in strict mode.
const evidence = parseRepositoryEvidence('strict');
const evidenceErrors = evidence.issues.filter(
  (issue) => issue.severity === 'error',
);
const sessionIds = new Set(evidence.sessions.map(({ id }) => id));
const claimIssues = scenarioClaimIssues(sessionIds);

const checks: { name: string; passed: boolean }[] = [
  ...Object.entries(LINKS).map(([name, value]) => ({
    name: `LINKS.${name} must not be null`,
    passed: value !== null,
  })),
  {
    name: 'FEATURED_CASE must reference real evidence',
    passed:
      FEATURED_CASE.provenance === 'real' &&
      Boolean(FEATURED_CASE.evidenceId) &&
      sessionIds.has(FEATURED_CASE.evidenceId!),
  },
  {
    name: `every real scenario claim must reference a worklog session (${claimIssues.length} unsupported)`,
    passed: claimIssues.length === 0,
  },
  { name: 'MY_WEEK is still a placeholder', passed: MY_WEEK_FINAL },
  {
    name: `evidence must pass strict validation (${evidenceErrors.length} errors)`,
    passed: evidenceErrors.length === 0,
  },
];
for (const check of checks)
  console.log(`${check.passed ? 'PASS' : 'FAIL'} ${check.name}`);
for (const issue of evidenceErrors) console.log(`  ${formatIssue(issue)}`);
for (const claim of claimIssues) console.log(`  scenario: ${claim}`);
const failures = checks.filter((check) => !check.passed).length;
console.log(`submission: ${failures} failed checks`);
process.exitCode = failures > 0 ? 1 : 0;
