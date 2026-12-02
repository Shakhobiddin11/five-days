/**
 * Test helpers. jsdom has no layout engine, so geometry is stubbed explicitly
 * per element; real-browser measurement is covered by the P4 consistency e2e.
 */

export function mount(html: string): HTMLElement {
  const root = document.createElement('div');
  root.setAttribute('data-preview', '');
  root.innerHTML = html;
  document.body.append(root);
  return root;
}

export function setRect(
  element: Element,
  {
    left = 0,
    top = 0,
    width,
    height,
  }: {
    left?: number;
    top?: number;
    width: number;
    height: number;
  },
) {
  const rect = {
    left,
    top,
    width,
    height,
    x: left,
    y: top,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  };
  element.getBoundingClientRect = () => rect as DOMRect;
}

export function setScroll(
  element: Element,
  { scrollWidth, clientWidth }: { scrollWidth: number; clientWidth: number },
) {
  Object.defineProperty(element, 'scrollWidth', { value: scrollWidth });
  Object.defineProperty(element, 'clientWidth', { value: clientWidth });
}

export const byId = (root: Element, id: string) => {
  const element = root.querySelector(`#${id}`);
  if (!element) throw new Error(`fixture is missing #${id}`);
  return element;
};
