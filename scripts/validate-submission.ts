import { FEATURED_CASE } from '../src/content/featuredCase.ru';
import { LINKS } from '../src/content/links';
import { MY_WEEK_FINAL } from '../src/engine/presets';

const checks: { name: string; passed: boolean }[] = [
  ...Object.entries(LINKS).map(([name, value]) => ({
    name: `LINKS.${name} must not be null`,
    passed: value !== null,
  })),
  {
    name: 'FEATURED_CASE must reference real evidence',
    passed:
      FEATURED_CASE.provenance === 'real' && Boolean(FEATURED_CASE.evidenceId),
  },
  { name: 'MY_WEEK is still a placeholder', passed: MY_WEEK_FINAL },
  { name: 'evidence parsing not implemented (P6)', passed: false },
];
for (const check of checks)
  console.log(`${check.passed ? 'PASS' : 'FAIL'} ${check.name}`);
const failures = checks.filter((check) => !check.passed).length;
console.log(`submission: ${failures} failed checks`);
process.exitCode = failures > 0 ? 1 : 0;
