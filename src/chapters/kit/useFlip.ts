import { useLayoutEffect, useRef } from 'react';

/**
 * FLIP: when an item moves to another place in the layout, it glides from
 * where it was. Items carry `data-flip="<key>"` inside the container.
 */
export function useFlip<T extends HTMLElement>(dependency: unknown) {
  const root = useRef<T>(null);
  const last = useRef(new Map<string, DOMRect>());

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const next = new Map<string, DOMRect>();
    el.querySelectorAll<HTMLElement>('[data-flip]').forEach((item) => {
      const key = item.dataset.flip!;
      const rect = item.getBoundingClientRect();
      next.set(key, rect);
      const before = last.current.get(key);
      if (!before || reduce) return;
      const dx = before.left - rect.left;
      const dy = before.top - rect.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      item.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)` },
          { transform: 'translate(0, 0)' },
        ],
        { duration: 520, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
      );
    });
    last.current = next;
  }, [dependency]);

  return root;
}
