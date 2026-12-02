import type { DomCheck, DomViolation } from './types';
import { composite, contrastRatio, parseColor, type Rgba } from './color';
import { describe, elementsWithin, isNotPainted, sourceOf } from './dom';

const WHITE: Rgba = { r: 255, g: 255, b: 255, a: 1 };

function hasOwnText(element: Element): boolean {
  return Array.from(element.childNodes).some(
    (node) => node.nodeType === 3 && (node.textContent ?? '').trim() !== '',
  );
}

/**
 * Effective background behind `element`: walk ancestors to the first opaque
 * `background-color`, compositing semi-transparent layers on the way.
 * Returns null when a background image is involved (not measurable).
 * Falls back to white (the canvas) if no opaque background is found.
 */
function effectiveBackground(element: Element): Rgba | null {
  const layers: Rgba[] = [];
  for (let node: Element | null = element; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.backgroundImage && style.backgroundImage !== 'none') return null;
    const colour = parseColor(style.backgroundColor || 'transparent');
    if (!colour) return null;
    if (colour.a > 0) layers.push(colour);
    if (colour.a >= 1) break;
  }
  return layers.reduceRight<Rgba>(
    (under, layer) => composite(layer, under),
    WHITE,
  );
}

function isLargeText(style: CSSStyleDeclaration): boolean {
  const size = parseFloat(style.fontSize) || 16;
  const weight =
    style.fontWeight === 'bold' || style.fontWeight === 'bolder'
      ? 700
      : parseInt(style.fontWeight, 10) || 400;
  return size >= 24 || (size >= 18.66 && weight >= 700);
}

/**
 * SPEC §6.4 `contrast`. For every element with its own non-whitespace text,
 * compares `color` against the effective background (WCAG 2.x). Threshold
 * 4.5:1, or 3:1 for large text (≥ 24 px, or ≥ 18.66 px and bold). The ratio
 * is not rounded up: 4.48:1 fails.
 *
 * Not measured (skipped, never guessed): elements that aren't painted
 * (`display: none` or `hidden` on the element or an ancestor,
 * `visibility: hidden`, `opacity: 0` on the element or an ancestor),
 * backgrounds with images, colour formats other than sRGB rgb()/hex.
 * Partial ancestor `opacity` is not taken into account.
 */
export const checkContrast: DomCheck = (root) => {
  const violations: DomViolation[] = [];
  for (const element of elementsWithin(root)) {
    if (!hasOwnText(element)) continue;
    if (isNotPainted(element, root, { opacity: true })) continue;
    const style = getComputedStyle(element);
    const foreground = parseColor(style.color);
    const background = effectiveBackground(element);
    if (!foreground || !background) continue;
    const ratio = contrastRatio(composite(foreground, background), background);
    const threshold = isLargeText(style) ? 3 : 4.5;
    if (ratio < threshold) {
      violations.push({
        check: 'contrast',
        element,
        source: sourceOf(element),
        detail: `${describe(element)} contrast ${ratio.toFixed(2)}:1 < ${threshold}:1`,
      });
    }
  }
  return violations;
};
