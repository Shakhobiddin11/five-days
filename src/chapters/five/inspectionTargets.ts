import type { PreviewState } from '../../engine/types';
import type { PreflightFinding } from '../../qa/runPreflight';

export type TaggedMeasuredFinding = Extract<
  PreflightFinding,
  { detection: 'dom' }
>;

const REPAIRED_TARGETS: Readonly<Record<string, string>> = {
  'defect:core': '.preview-core-strip',
  'defect:journey': '[data-preview-block="journey"] button:first-of-type',
  'defect:workflow': '.preview-workflow-note',
  'defect:stack': '[data-preview-block="stack"] img',
  'defect:comparison': '[data-preview-block="comparison"] button',
  'defect:darkTheme': '[data-preview-block="themeToggle"]',
  'layer:mobile': '.preview-panels',
  'layer:a11y': '.preview-secondary',
};

export function measuredSource({ source }: TaggedMeasuredFinding) {
  return source.kind === 'defect'
    ? `defect:${source.feature}`
    : `layer:${source.layer}`;
}

export function measuresDevice(
  finding: TaggedMeasuredFinding,
  device: PreviewState['device'],
) {
  return (
    device === 'phone' ||
    (finding.check !== 'overflow' && finding.check !== 'tapTarget')
  );
}

export function findInspectionTarget(
  frame: HTMLElement | null,
  source: string,
  repaired = false,
) {
  const selector = repaired
    ? REPAIRED_TARGETS[source]
    : `[data-source="${source}"]`;
  if (!selector) return;

  const candidates = frame?.querySelectorAll<HTMLElement>(
    `[data-frame-viewport] [data-preview] ${selector}`,
  );
  return Array.from(candidates ?? []).find(
    (node) =>
      node.getClientRects().length > 0 &&
      window.getComputedStyle(node).visibility === 'visible',
  );
}
