import { COPY } from '../content/copy.ru';
import type { RefObject } from 'react';
import styles from './Shell.module.css';

type Props = {
  day?: number;
  hours?: { left: number; budget: number };
  menuOpen: boolean;
  onMenu: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
};

const hourFormat = new Intl.NumberFormat('ru', { maximumFractionDigits: 1 });

export function TopBar({ day, hours, menuOpen, onMenu, menuButtonRef }: Props) {
  return (
    <header className={styles.topBar}>
      <span className={styles.wordmark}>
        <span className={styles.fullWordmark}>{COPY.wordmark}</span>
        <span className={styles.shortWordmark}>{COPY.shortWordmark}</span>
      </span>
      {day && (
        <div className={styles.journeyStatus}>
          <span key={day} className={styles.daySlate}>
            {COPY.daySlate(day)}
          </span>
          {hours && (
            <span className={styles.hoursMeter} aria-live="polite">
              <span className={styles.hoursFull}>
                Осталось {hourFormat.format(hours.left)} ч из {hours.budget}
              </span>
              <span className={styles.hoursCompact}>
                {hourFormat.format(hours.left)}/{hours.budget} ч
              </span>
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
