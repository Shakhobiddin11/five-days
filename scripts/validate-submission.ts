import { LINKS } from '../src/content/links';

const checks: { name: string; passed: boolean }[] = [
  ...Object.entries(LINKS).map(([name, value]) => ({
    name: `LINKS.${name} must not be null`,
    passed: value !== null,
  })),
  { name: 'FEATURED_CASE not implemented (P4/P6)', passed: false },
  { name: 'MY_WEEK not implemented (P1/P6)', passed: false },
  { name: 'evidence parsing not implemented (P6)', passed: false },
];
for (const check of checks)
  console.log(`${check.passed ? 'PASS' : 'FAIL'} ${check.name}`);
const failures = checks.filter((check) => !check.passed).length;
console.log(`submission: ${failures} failed checks (expected in P0)`);
process.exitCode = failures > 0 ? 1 : 0;
