import { COPY } from '../content/copy.ru';
import type { RefObject } from 'react';
import styles from './Shell.module.css';

type Props = {
  day?: number;
  menuOpen: boolean;
  onMenu: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
};

export function TopBar({ day, menuOpen, onMenu, menuButtonRef }: Props) {
  return (
    <header className={styles.topBar}>
      <span className={styles.wordmark}>
        <span className={styles.fullWordmark}>{COPY.wordmark}</span>
        <span className={styles.shortWordmark}>{COPY.shortWordmark}</span>
      </span>
      {day && <span className={styles.daySlate}>{COPY.daySlate(day)}</span>}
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
