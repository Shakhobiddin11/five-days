import type { DomCheck, DomViolation } from './types';
import { describe, sourceOf } from './dom';

const TOLERANCE_PX = 1;
const CLIPPING = new Set(['hidden', 'clip', 'scroll', 'auto']);

/** An ancestor below `root` clips horizontal overflow inside the container. */
function clippedWithinRoot(element: Element, root: Element, edge: number) {
  for (
    let node = element.parentElement;
    node && node !== root;
    node = node.parentElement
  ) {
    const style = getComputedStyle(node);
    if (
      CLIPPING.has(style.overflowX || style.overflow) &&
      node.getBoundingClientRect().right <= edge + TOLERANCE_PX
    )
      return true;
  }
  return false;
}

/**
 * SPEC §6.4 `overflow`. Run on the phone (375 px) measurement instance.
 *
 * Reports the outermost elements whose right edge passes the container's
 * right edge by more than 1 px (descendants of a reported element are not
 * reported again, and content clipped by an inner scroll/hidden container is
 * ignored). If nothing specific is found but the root still scrolls
 * horizontally, the root itself is reported.
 */
export const checkOverflow: DomCheck = (root) => {
  const edge = root.getBoundingClientRect().right;
  const violations: DomViolation[] = [];
  const reported: Element[] = [];

  for (const element of Array.from(root.querySelectorAll('*'))) {
    if (reported.some((outer) => outer.contains(element))) continue;
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;
    if (rect.right <= edge + TOLERANCE_PX) continue;
    if (clippedWithinRoot(element, root, edge)) continue;
    reported.push(element);
    violations.push({
      check: 'overflow',
      element,
      source: sourceOf(element),
      detail: `${describe(element)} right edge ${Math.round(rect.right)}px > container ${Math.round(edge)}px`,
    });
  }

  if (
    violations.length === 0 &&
    root.scrollWidth > root.clientWidth + TOLERANCE_PX
  ) {
    violations.push({
      check: 'overflow',
      element: root,
      source: sourceOf(root),
      detail: `root scrollWidth ${root.scrollWidth}px > clientWidth ${root.clientWidth}px`,
    });
  }
  return violations;
};
