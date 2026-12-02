// Shared by build-evidence.ts (lenient) and validate-submission.ts (strict):
// the same parser, the same files, only the mode differs (SPEC §8.4, §10.4).
import { existsSync, readFileSync } from 'node:fs';
import { parseEvidence, type Mode, type ParsedEvidence } from '../src/evidence';

export const repositoryRoot = new URL('../', import.meta.url);

/** Repository-relative paths only; anything escaping the repository is "missing". */
export const fileExists = (path: string) =>
  !path.startsWith('/') &&
  !path.split(/[\\/]/).includes('..') &&
  existsSync(new URL(path, repositoryRoot));

const read = (file: string) => ({
  file,
  text: readFileSync(new URL(file, repositoryRoot), 'utf8'),
});

export const parseRepositoryEvidence = (mode: Mode): ParsedEvidence =>
  parseEvidence(
    { worklog: read('AI_WORKLOG.md'), decisions: read('DECISIONS.md') },
    { mode, fileExists },
  );
