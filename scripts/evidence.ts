// Shared by build-evidence.ts (lenient) and validate-submission.ts (strict):
// the same parser, the same files, only the mode differs (SPEC §8.4, §10.4).
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FEATURED_CASE } from '../src/content/featuredCase.ru';
import { FEATURES } from '../src/content/scenario.ru';
import { scenarioEvidenceIssues } from '../src/content/schema';
import { parseEvidence, type Mode, type ParsedEvidence } from '../src/evidence';

export const repositoryRoot = new URL('../', import.meta.url);

/**
 * True only for a regular file inside the repository, addressed by a
 * repository-relative path. Absolute paths, drive letters, URLs, `..`
 * segments, directories and symlinks that resolve outside the repository
 * all count as missing.
 */
export function repositoryFileExists(
  path: string,
  root = fileURLToPath(repositoryRoot),
): boolean {
  if (!path || isAbsolute(path) || /^[a-z][a-z0-9+.-]*:/i.test(path))
    return false;
  const segments = path.split(/[\\/]/);
  if (segments.includes('..') || segments.includes('')) return false;
  try {
    const base = realpathSync(root);
    const target = realpathSync(resolve(base, path));
    const inside = relative(base, target);
    if (!inside || inside.startsWith('..' + sep) || inside === '..')
      return false;
    if (isAbsolute(inside)) return false;
    return statSync(target).isFile();
  } catch {
    return false;
  }
}

export const fileExists = (path: string) => repositoryFileExists(path);

/** A missing file is reported by the parser (warning in lenient, error in strict). */
const read = (file: string) => {
  const url = new URL(file, repositoryRoot);
  return { file, text: existsSync(url) ? readFileSync(url, 'utf8') : null };
};

/**
 * SPEC §8.4: every scenario claim marked `provenance: 'real'` (each feature's
 * AI failure and the featured case) must name a session that exists in the
 * parsed worklog. The build warns; validate:submission fails.
 */
export const scenarioClaimIssues = (
  sessionIds: ReadonlySet<string>,
  scenario = { features: FEATURES, featuredCase: FEATURED_CASE },
) => scenarioEvidenceIssues(scenario, sessionIds);

export const parseRepositoryEvidence = (mode: Mode): ParsedEvidence =>
  parseEvidence(
    { worklog: read('AI_WORKLOG.md'), decisions: read('DECISIONS.md') },
    { mode, fileExists },
  );
