/** Shared DOM helpers for the pre-flight checks. No side effects. */

export function sourceOf(element: Element): string | null {
  return element.closest('[data-source]')?.getAttribute('data-source') ?? null;
}

/** `root` itself plus every descendant element, in document order. */
export function elementsWithin(root: Element, selector = '*'): Element[] {
  const descendants = Array.from(root.querySelectorAll(selector));
  return root.matches(selector) ? [root, ...descendants] : descendants;
}

/**
 * Hidden from assistive technology by markup between `element` and `root`.
 * The root itself is ignored: measurement instances are deliberately
 * `aria-hidden` as a whole (SPEC §6.3–6.4), which must not mask their content.
 */
export function isHiddenWithinRoot(element: Element, root: Element): boolean {
  for (
    let node: Element | null = element;
    node && node !== root;
    node = node.parentElement
  ) {
    if (node.hasAttribute('hidden')) return true;
    if (node.getAttribute('aria-hidden') === 'true') return true;
  }
  return false;
}

const nodesUpTo = function* (
  element: Element,
  root: Element,
  inclusive: boolean,
) {
  for (let node: Element | null = element; node; node = node.parentElement) {
    if (node === root && !inclusive) return;
    yield node;
    if (node === root) return;
  }
};

/** `display: none` (including the `hidden` attribute) on the element or an ancestor. */
function inUndisplayedTree(
  element: Element,
  root: Element,
  inclusive: boolean,
) {
  for (const node of nodesUpTo(element, root, inclusive)) {
    if (node.hasAttribute('hidden')) return true;
    if (getComputedStyle(node).display === 'none') return true;
  }
  return false;
}

/** Computed `visibility` is inherited, so only the element itself is read. */
function isVisibilityHidden(element: Element) {
  const { visibility } = getComputedStyle(element);
  return visibility === 'hidden' || visibility === 'collapse';
}

/**
 * Not in the accessibility tree because of markup or CSS between `element`
 * and `root`: `hidden`, `aria-hidden="true"`, `display: none` on the element
 * or an ancestor, or `visibility: hidden` on the element. The root itself is
 * ignored: measurement instances are deliberately `aria-hidden` and `inert`
 * as a whole (SPEC §6.3–6.4), which must not mask their content.
 */
export function isExcludedFromA11y(element: Element, root: Element): boolean {
  if (isHiddenWithinRoot(element, root)) return true;
  if (inUndisplayedTree(element, root, false)) return true;
  return isVisibilityHidden(element);
}

/**
 * Not painted, so there is nothing to see or tap: `display: none` or `hidden`
 * on the element or any ancestor up to and including `root`, or
 * `visibility: hidden | collapse` on the element. With `opacity: true`, an
 * `opacity: 0` element or ancestor also counts (used by `contrast`; a
 * transparent control still receives taps, so `tapTarget` doesn't use it).
 */
export function isNotPainted(
  element: Element,
  root: Element,
  { opacity = false }: { opacity?: boolean } = {},
): boolean {
  if (inUndisplayedTree(element, root, true)) return true;
  if (isVisibilityHidden(element)) return true;
  if (opacity)
    for (const node of nodesUpTo(element, root, true))
      if (parseFloat(getComputedStyle(node).opacity) === 0) return true;
  return false;
}

/**
 * Text a screen reader would read from the element's subtree (a subset of
 * accname 1.2 "name from content"): text nodes plus descendant `aria-label`
 * and image `alt`, skipping descendants that are `hidden`, `aria-hidden`,
 * `display: none`, and text whose parent is `visibility: hidden`.
 *
 * `includeHidden` is for nodes referenced directly by `aria-labelledby`,
 * which accname allows to contribute even when they are hidden.
 */
export function accessibleText(
  element: Element,
  { includeHidden = false }: { includeHidden?: boolean } = {},
): string {
  let text = '';
  const walk = (node: Node) => {
    if (node.nodeType === 3) {
      const parent = node.parentElement;
      if (!includeHidden && parent && isVisibilityHidden(parent)) return;
      text += node.textContent ?? '';
      return;
    }
    if (node.nodeType !== 1) return;
    const child = node as Element;
    if (child !== element) {
      if (!includeHidden) {
        if (child.getAttribute('aria-hidden') === 'true') return;
        if (child.hasAttribute('hidden')) return;
        if (getComputedStyle(child).display === 'none') return;
      }
      const label = child.getAttribute('aria-label')?.trim();
      if (label) {
        text += ` ${label} `;
        return;
      }
      if (child.tagName === 'IMG') {
        text += ` ${child.getAttribute('alt') ?? ''} `;
        return;
      }
    }
    child.childNodes.forEach(walk);
  };
  walk(element);
  return text.replace(/\s+/g, ' ').trim();
}

export function describe(element: Element): string {
  const tag = element.tagName.toLowerCase();
  const id = element.id ? `#${element.id}` : '';
  const source = sourceOf(element);
  return `<${tag}${id}>${source ? ` [${source}]` : ''}`;
}
