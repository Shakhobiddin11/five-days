import type { ReactNode } from 'react';
import { ChapterProduct, showMobileChapterFocus } from './ChapterProduct';
import styles from './kit.module.css';

export function ChapterLayout({
  kicker,
  story,
  product,
  preview,
  pinned = true,
  className,
}: {
  kicker: string;
  story: ReactNode;
  product?: ReactNode;
  preview?: ReactNode;
  pinned?: boolean;
  className?: string;
}) {
  return (
    <div
      className={className ? `${styles.layout} ${className}` : styles.layout}
      data-pinned={pinned}
    >
      <div className={styles.story} onFocusCapture={showMobileChapterFocus}>
        <p className={styles.mono}>{kicker}</p>
        {story}
      </div>
      <ChapterProduct className={styles.product} preview={preview}>
        {product}
      </ChapterProduct>
    </div>
  );
}
