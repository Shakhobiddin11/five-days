import { COPY } from '../content/copy.ru';
import type { RefObject } from 'react';
import styles from './Shell.module.css';

type Props = {
  day?: number;
  hours?: { left: number } | { minimum: number; budget: number };
  menuOpen: boolean;
  onMenu: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
};

const hourFormat = new Intl.NumberFormat('ru', { maximumFractionDigits: 1 });

export function TopBar({ day, hours, menuOpen, onMenu, menuButtonRef }: Props) {
  const left = hours && 'left' in hours ? hours.left : undefined;
  const overBudget = left !== undefined && left < 0;
  const budgetLine =
    hours && 'minimum' in hours
      ? `С AI от ${hourFormat.format(hours.minimum)} / ${hours.budget} ч`
      : left === undefined
        ? null
        : `${overBudget ? 'Перерасход' : 'Осталось'} ${hourFormat.format(Math.abs(left))} ч`;

  return (
    <header className={styles.topBar} data-journey-header={day || undefined}>
      <span className={styles.wordmark}>
        <span className={styles.fullWordmark}>{COPY.wordmark}</span>
        <span className={styles.shortWordmark}>{COPY.shortWordmark}</span>
      </span>
      {day && (
        <div className={styles.journeyStatus}>
          <div className={styles.journeyProgress}>
            <span key={day} className={styles.daySlate}>
              {COPY.daySlate(day)}
            </span>
            <span className={styles.progressTicks} aria-hidden="true">
              {[1, 2, 3, 4, 5].map((step) => (
                <i key={step} data-progress={step <= day ? 'on' : 'off'} />
              ))}
            </span>
          </div>
          {budgetLine && (
            <span
              className={styles.hoursMeter}
              data-over-budget={overBudget || undefined}
              aria-live="polite"
            >
              {budgetLine}
            </span>
          )}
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
        <span>{COPY.menu}</span>
        <span className={styles.menuGlyph} aria-hidden="true">
          <i />
          <i />
        </span>
      </button>
    </header>
  );
}
