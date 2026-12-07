import { useEffect, useRef } from 'react';
import styles from './kit.module.css';

/**
 * A once-only, skippable chapter opening: a large outlined numeral set on
 * the same baseline as the title, two lines of situation, one action.
 */
export function ChapterTitle({
  n,
  title,
  lines,
  cta,
  onOpen,
}: {
  n: number;
  title: string;
  lines: readonly string[];
  cta: string;
  onOpen: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);
  return (
    <section className={styles.titleCard} aria-labelledby={`chapter-${n}`}>
      <span className={styles.numeral} aria-hidden="true">
        {String(n).padStart(2, '0')}
      </span>
      <div className={styles.titleText}>
        <p className={styles.mono}>Глава {n} из 5</p>
        <h1
          id={`chapter-${n}`}
          ref={heading}
          tabIndex={-1}
          className={styles.chapterTitle}
        >
          {title}
        </h1>
        {lines.map((line, i) => (
          <p key={line} className={styles.titleLine} data-line={i}>
            {line}
          </p>
        ))}
        <button
          type="button"
          className={`button ${styles.titleCta}`}
          onClick={onOpen}
        >
          {cta}
        </button>
      </div>
    </section>
  );
}
