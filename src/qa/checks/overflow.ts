import type { DomCheck, DomViolation } from './types';
import { describe, sourceOf } from './dom';

const TOLERANCE_PX = 1;
const CLIPPING = new Set(['hidden', 'clip', 'scroll', 'auto']);
const BOXLESS = new Set(['inline', 'contents']);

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
 * Right edge of the content box the element is laid out in: the nearest
 * ancestor (up to `root`) that generates a block-level box.
 */
function containingContentRight(element: Element, root: Element): number {
  let parent = element.parentElement ?? root;
  while (parent !== root && BOXLESS.has(getComputedStyle(parent).display))
    parent = parent.parentElement ?? root;
  const style = getComputedStyle(parent);
  return (
    parent.getBoundingClientRect().right -
    (parseFloat(style.borderRightWidth) || 0) -
    (parseFloat(style.paddingRight) || 0)
  );
}

/**
 * SPEC §6.4 `overflow`. Run on the phone (375 px) measurement instance.
 *
 * Reports every element that **causes** horizontal overflow: its right edge
 * passes both the container's right edge and the right edge of its own
 * containing content box by more than 1 px. A descendant that is only as wide
 * as an already-overflowing parent is not reported, but a descendant that
 * overflows that parent on its own is, so two independent causes (e.g. a
 * missing mobile layer and a defective fixed-width banner inside it) are both
 * measured. Content clipped by an inner hidden/scroll container is ignored.
 * If no element is found but the root still scrolls horizontally, the root
 * itself is reported. See `src/qa/PREVIEW_CONTRACT.md`.
 */
export const checkOverflow: DomCheck = (root) => {
  const edge = root.getBoundingClientRect().right;
  const violations: DomViolation[] = [];

  for (const element of Array.from(root.querySelectorAll('*'))) {
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;
    if (rect.right <= edge + TOLERANCE_PX) continue;
    if (rect.right <= containingContentRight(element, root) + TOLERANCE_PX)
      continue;
    if (clippedWithinRoot(element, root, edge)) continue;
    violations.push({
      check: 'overflow',
      element,
      source: sourceOf(element),
      detail: `${describe(element)} right edge ${Math.round(rect.right)}px > container ${Math.round(edge)}px and its parent`,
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
