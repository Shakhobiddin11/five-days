// SPEC §10.4: parse AI_WORKLOG.md and DECISIONS.md in lenient mode and write
// the visitor-facing evidence for the AI Workflow screen. Runs on predev and
// prebuild. Structural errors fail the build; soft issues (TODO, missing
// prompt files, unknown references) only warn until validate:submission.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { formatIssue } from '../src/evidence';
import { toPublicEvidence } from '../src/evidence/public';
import {
  fileExists,
  parseRepositoryEvidence,
  repositoryRoot,
  scenarioClaimIssues,
} from './evidence';

const parsed = parseRepositoryEvidence('lenient');
for (const issue of parsed.issues) console.warn(formatIssue(issue));
const claims = scenarioClaimIssues(new Set(parsed.sessions.map((s) => s.id)));
for (const claim of claims) console.warn(`scenario warning ${claim}`);

const evidence = toPublicEvidence(parsed, fileExists);
const directory = new URL('src/content/generated/', repositoryRoot);
await mkdir(directory, { recursive: true });
const output = new URL('evidence.json', directory);
await writeFile(output, JSON.stringify(evidence, null, 2) + '\n');

console.log(
  `evidence: ${evidence.sessions.length} sessions, ${evidence.decisions.length} decisions, ` +
    `${evidence.issues.errors} errors, ${evidence.issues.warnings} warnings → ` +
    fileURLToPath(output),
);
if (evidence.issues.errors > 0) process.exitCode = 1;
