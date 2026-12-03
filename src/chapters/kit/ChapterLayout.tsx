import { useRef, type FocusEvent, type ReactNode } from 'react';
import styles from './kit.module.css';

/**
 * Story beside the product on wide screens; on phones the product is
 * pinned above the story so every tap's result stays in view.
 */
export function ChapterLayout({
  kicker,
  story,
  product,
  pinned = true,
  className,
}: {
  kicker: string;
  story: ReactNode;
  product: ReactNode;
  pinned?: boolean;
  className?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);

  function showKeyboardFocus(event: FocusEvent<HTMLDivElement>) {
    const target = event.target;
    if (!target.matches(':focus-visible')) return;
    if (
      !window.matchMedia('(max-width: 1023px) and (min-height: 651px)').matches
    )
      return;

    window.requestAnimationFrame(() => {
      const product = panel.current;
      if (!product || document.activeElement !== target) return;
      if (window.getComputedStyle(product).position !== 'sticky') return;

      const obstruction = product.getBoundingClientRect();
      const control = target.getBoundingClientRect();
      if (obstruction.bottom > control.top && obstruction.top < control.bottom)
        window.scrollBy(0, control.top - obstruction.bottom - 8);
    });
  }

  return (
    <div
      className={className ? `${styles.layout} ${className}` : styles.layout}
      data-pinned={pinned}
    >
      <div className={styles.story} onFocusCapture={showKeyboardFocus}>
        <p className={styles.mono}>{kicker}</p>
        {story}
      </div>
      <div className={styles.product} ref={panel} data-chapter-product="">
        {product}
      </div>
    </div>
  );
}
