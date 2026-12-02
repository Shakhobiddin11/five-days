import { COPY } from '../content/copy.ru';
import type { CSSProperties, RefObject } from 'react';
import styles from './Shell.module.css';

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
      {day && (
        <div className={styles.journeyStatus}>
          <div className={styles.journeyProgress}>
            <span key={day} className={styles.daySlate}>
              {COPY.daySlate(day)}
            </span>
            <span className={styles.progressTicks} aria-hidden="true">
              {[1, 2, 3, 4, 5].map((step) => (
                <i
                  key={step}
                  data-progress={
                    step < day ? 'done' : step === day ? 'current' : 'next'
                  }
                />
              ))}
            </span>
          </div>
          {hours && (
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
