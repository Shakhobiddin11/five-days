import { useEffect, useState, type ComponentType } from 'react';
import { STEP_IDS } from '../engine/types';
import { ChapterFive } from './five/Verification';
import { ChapterTitle } from './kit';
import { ChapterOne } from './one/ChapterOne';
import { ChapterTwo } from './two/ChapterTwo';
import { ChapterThree } from './three/ChapterThree';
import { ChapterFour } from './four/ChapterFour';
import styles from './parts.module.css';
import { CHAPTER_TITLES, type ChapterNumber } from './story/chapters.ru';
import type { ChapterProps } from './types';

const BODIES: Record<ChapterNumber, ComponentType<ChapterProps>> = {
  1: ChapterOne,
  2: ChapterTwo,
  3: ChapterThree,
  4: ChapterFour,
  5: ChapterFive,
};

const seenTitles = new Set<ChapterNumber>();

/** Drop-in for <Day>: a once-only title card, then the chapter body. */
export function ChapterScreen({
  day,
  entering = false,
  ...props
}: ChapterProps & { day: number; entering?: boolean }) {
  const n = (day >= 1 && day <= 5 ? day : 1) as ChapterNumber;
  const [restored] = useState(!entering);
  const [showTitle, setShowTitle] = useState(
    () =>
      entering &&
      !seenTitles.has(n) &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    seenTitles.add(n);
  }, [n]);
  const t = CHAPTER_TITLES[n];
  if (showTitle)
    return (
      <ChapterTitle
        n={n}
        title={t.title}
        lines={t.lines}
        cta={t.cta}
        onOpen={() => setShowTitle(false)}
      />
    );
  const Body = BODIES[n];
  const previous = STEP_IDS[n - 1];
  return (
    <>
      <Body {...props} restored={restored} />
      {n >= 3 && previous && (
        <nav className={styles.chapterNavigation} aria-label="Главы недели">
          <button
            type="button"
            className="button button-secondary"
            onClick={() =>
              props.dispatch({ type: 'GO_TO_STEP', step: previous })
            }
          >
            К предыдущей главе
          </button>
        </nav>
      )}
    </>
  );
}
