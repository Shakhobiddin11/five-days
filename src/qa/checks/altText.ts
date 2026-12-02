import type { DomCheck } from './types';
import { describe, elementsWithin, sourceOf } from './dom';

/**
 * SPEC §6.4 `altText`. Reports `img` elements without an `alt` attribute.
 * An empty `alt=""` is valid (decorative image) and is not reported.
 */
export const checkAltText: DomCheck = (root) =>
  elementsWithin(root, 'img')
    .filter((image) => !image.hasAttribute('alt'))
    .map((element) => ({
      check: 'altText' as const,
      element,
      source: sourceOf(element),
      detail: `${describe(element)} has no alt attribute`,
    }));
