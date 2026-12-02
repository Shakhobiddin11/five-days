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

/**
 * Text a screen reader would read from the element's subtree: text nodes,
 * skipping `aria-hidden="true"` and `hidden` descendants, plus non-empty
 * `alt` of images and `aria-label` of descendants.
 */
export function accessibleText(element: Element): string {
  let text = '';
  const walk = (node: Node) => {
    if (node.nodeType === 3) {
      text += node.textContent ?? '';
      return;
    }
    if (node.nodeType !== 1) return;
    const child = node as Element;
    if (child !== element) {
      if (child.getAttribute('aria-hidden') === 'true') return;
      if (child.hasAttribute('hidden')) return;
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
