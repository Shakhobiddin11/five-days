import type { DomCheck, DomViolation } from './types';
import { describe, elementsWithin, isNotPainted, sourceOf } from './dom';

const MIN_PX = 24; // WCAG 2.2 AA, 2.5.8 Target Size (Minimum)
const SELECTOR = 'a, button, [role="button"], input';

/**
 * SPEC §6.4 `tapTarget`. Run on the phone (375 px) measurement instance.
 * Reports interactive elements whose bounding box is narrower or shorter than
 * 24 CSS px. Skipped: `input[type=hidden]`, 0×0 boxes, and controls that
 * aren't painted (`display: none` or `hidden` on the element or an ancestor,
 * `visibility: hidden`). A `visibility: hidden` control keeps its box but
 * cannot be tapped, so its size is not a finding.
 * The WCAG spacing exception is intentionally not applied (stricter).
 */
export const checkTapTarget: DomCheck = (root) => {
  const violations: DomViolation[] = [];
  for (const element of elementsWithin(root, SELECTOR)) {
    if (element.matches('input[type="hidden"]')) continue;
    if (isNotPainted(element, root)) continue;
    const { width, height } = element.getBoundingClientRect();
    if (width === 0 && height === 0) continue;
    if (width >= MIN_PX && height >= MIN_PX) continue;
    violations.push({
      check: 'tapTarget',
      element,
      source: sourceOf(element),
      detail: `${describe(element)} ${Math.round(width)}×${Math.round(height)}px < ${MIN_PX}×${MIN_PX}px`,
    });
  }
  return violations;
};
