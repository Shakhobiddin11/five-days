import type { DomCheck } from './types';
import {
  accessibleText,
  describe,
  elementsWithin,
  isExcludedFromA11y,
  sourceOf,
} from './dom';

const SELECTOR = 'button, a, [role="button"]';

function labelledByText(element: Element): string {
  const ids = element.getAttribute('aria-labelledby')?.split(/\s+/) ?? [];
  return ids
    .map((id) => (id ? element.ownerDocument.getElementById(id) : null))
    .map((label) =>
      label
        ? accessibleText(label, {
            // accname: a directly referenced node counts even when hidden.
            includeHidden: isExcludedFromA11y(label, label.ownerDocument.body),
          })
        : '',
    )
    .join(' ')
    .trim();
}

export function hasAccessibleName(element: Element): boolean {
  return (
    accessibleText(element) !== '' ||
    (element.getAttribute('aria-label') ?? '').trim() !== '' ||
    labelledByText(element) !== '' ||
    (element.getAttribute('title') ?? '').trim() !== ''
  );
}

/**
 * SPEC §6.4 `accessibleName`. Reports `button`, `a` and `[role=button]`
 * elements that have no name from: rendered text (excluding `hidden`,
 * `aria-hidden`, `display: none` and `visibility: hidden` descendants;
 * including descendant image `alt` and `aria-label`), `aria-label`, an
 * `aria-labelledby` that resolves to non-empty text, or `title`. Elements
 * excluded from the accessibility tree inside the root are skipped.
 */
export const checkAccessibleName: DomCheck = (root) =>
  elementsWithin(root, SELECTOR)
    .filter((element) => !isExcludedFromA11y(element, root))
    .filter((element) => !hasAccessibleName(element))
    .map((element) => ({
      check: 'accessibleName' as const,
      element,
      source: sourceOf(element),
      detail: `${describe(element)} has no accessible name`,
    }));
