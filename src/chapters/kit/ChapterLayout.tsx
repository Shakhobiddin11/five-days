import type { ReactNode } from 'react';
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
}: {
  kicker: string;
  story: ReactNode;
  product: ReactNode;
  pinned?: boolean;
}) {
  return (
    <div className={styles.layout} data-pinned={pinned}>
      <div className={styles.story}>
        <p className={styles.mono}>{kicker}</p>
        {story}
      </div>
      <div className={styles.product}>{product}</div>
    </div>
  );
}
