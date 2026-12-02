import type { hoursBreakdown } from '../engine/selectors';
import type { PublicEvidence } from '../evidence/public';
import type { WorklogPhase } from '../evidence/types';
import { LINKS } from './links';

// Written by `npm run evidence` (predev/prebuild) and gitignored. A glob keeps
// typecheck and unit tests working before the file exists; the screen then
// shows "нет данных" instead of failing.
const generated = import.meta.glob<PublicEvidence>(
  './generated/evidence.json',
  { eager: true, import: 'default' },
);

export const EVIDENCE: PublicEvidence | null =
  generated['./generated/evidence.json'] ?? null;

// Each journal phase contributes its recorded minutes to exactly one bar.
export const WEEK_CATEGORY_BY_PHASE = {
  concept: 'build',
  spec: 'build',
  setup: 'build',
  content: 'build',
  engine: 'build',
  preview: 'build',
  screens: 'build',
  'qa-checks': 'layers',
  evidence: 'build',
  polish: 'fixes',
  testing: 'review',
  release: 'build',
} as const satisfies Record<
  WorklogPhase,
  keyof ReturnType<typeof hoursBreakdown>
>;

/** Repo-relative source links point to the commit that supplied the evidence. */
export function evidenceSourceUrl(
  path: string,
  sourceRef: string | null | undefined = EVIDENCE?.sourceRef,
): string | null {
  if (
    !LINKS.github ||
    /^[a-z][a-z0-9+.-]*:|^\/\//i.test(path) ||
    path.includes('\\')
  )
    return null;

  const relative = path.replace(/^\.?\//, '');
  const file = relative.split(/[?#]/, 1)[0];
  if (!file || file.split('/').includes('..')) return null;

  const ref =
    sourceRef && /^[a-f0-9]{40}$/i.test(sourceRef) ? sourceRef : 'main';
  const base = `${LINKS.github}/blob/${ref}/`;
  const url = new URL(relative, base);
  return url.href.startsWith(base) && url.href.split(/[?#]/, 1)[0] !== base
    ? url.href
    : null;
}
