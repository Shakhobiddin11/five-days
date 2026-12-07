import { COPY } from '../content/copy.ru';
import type { CSSProperties, RefObject } from 'react';
import { CHAPTER_TITLES } from '../chapters/story/chapters.ru';
import styles from './Shell.module.css';

const CHAPTERS = [1, 2, 3, 4, 5] as const;

type Props = {
  day?: number;
  hours?: { used: number; budget: number; estimate: boolean };
  menuOpen: boolean;
  onMenu: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
};

const hourFormat = new Intl.NumberFormat('ru', { maximumFractionDigits: 1 });

export function TopBar({ day, hours, menuOpen, onMenu, menuButtonRef }: Props) {
  const left = hours ? hours.budget - hours.used : 0;
  const overBudget = left < 0;

  return (
    <header className={styles.topBar} data-journey-header={day || undefined}>
      <span className={styles.wordmark}>
        <span className={styles.fullWordmark}>{COPY.wordmark}</span>
        <span className={styles.shortWordmark}>{COPY.shortWordmark}</span>
      </span>
      <span className={styles.badge}>Проект для MOX</span>
      {day && (
        <ol className={styles.chapters} aria-label="Главы">
          {CHAPTERS.map((n) => (
            <li
              key={n}
              aria-current={n === day ? 'step' : undefined}
              aria-label={`Глава ${n} из ${CHAPTERS.length}. ${CHAPTER_TITLES[n].title}`}
              data-done={n < day || undefined}
            >
              <span className={styles.chapterNumber} aria-hidden="true">
                {n}
              </span>
              <span className={styles.chapterCount} aria-hidden="true">
                {n}/{CHAPTERS.length}
              </span>
              <span className={styles.chapterName}>
                {CHAPTER_TITLES[n].title}
              </span>
            </li>
          ))}
        </ol>
      )}
      {day && hours && (
        <div
          className={styles.budget}
          data-over-budget={overBudget || undefined}
          data-estimate={hours.estimate || undefined}
        >
          <span className={styles.hoursMeter} role="status">
            {hours.estimate
              ? `С AI от ${hourFormat.format(hours.used)} / ${hours.budget} ч`
              : `${overBudget ? 'Перерасход' : 'Осталось'} ${hourFormat.format(Math.abs(left))} ч`}
          </span>
          <span
            aria-hidden="true"
            className={styles.budgetRail}
            data-model-budget-rail
            style={
              {
                '--budget-used': Math.min(1, hours.used / hours.budget),
              } as CSSProperties
            }
          >
            <i />
          </span>
        </div>
      )}
      <button
        ref={menuButtonRef}
        className={styles.menuButton}
        onClick={onMenu}
        aria-label={COPY.menu}
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
        aria-controls={menuOpen ? 'site-menu' : undefined}
      >
        {COPY.menu}
      </button>
    </header>
  );
}
