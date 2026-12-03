import { useEffect, useRef, useSyncExternalStore } from 'react';
import { ChapterOne } from './ChapterOne';
import { Opening } from './Opening';
import styles from './p73.module.css';

// Isolated P7.3 prototype: #/p73 (opening) and #/p73/1 (Chapter 1).
// It reuses the real scenario, preview blocks and run codec, and changes
// nothing in the current journey.
const STARTED = 'p73:started';

function subscribe(notify: () => void) {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
}
const chapter = () =>
  window.location.hash.split('?', 1)[0] === '#/p73/1' ? 1 : 0;

function started() {
  try {
    return localStorage.getItem(STARTED) === '1';
  } catch {
    return false;
  }
}

export default function Prototype() {
  const current = useSyncExternalStore(subscribe, chapter);
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title =
      current === 0
        ? 'ПЯТЬ ДНЕЙ — прототип P7.3'
        : 'Глава 1. Обещание — ПЯТЬ ДНЕЙ, прототип P7.3';
    window.scrollTo(0, 0);
  }, [current]);

  return (
    <div className={styles.shell}>
      <a className="skip-link" href="#p73-main">
        К содержанию
      </a>
      <header className={styles.top}>
        <a href="#/p73" className={styles.wordmark}>
          ПЯТЬ ДНЕЙ
        </a>
        <span className={styles.badge}>Прототип P7.3</span>
        {current > 0 && (
          <ol className={styles.chapters} aria-label="Главы">
            {['Обещание', 'Команда', 'Ошибка', 'Отделка', 'Выпуск'].map(
              (name, i) => (
                <li key={name} aria-current={i === 0 ? 'step' : undefined}>
                  <span aria-hidden="true">{i + 1}</span>
                  <span className={styles.chapterName}>{name}</span>
                </li>
              ),
            )}
          </ol>
        )}
        <a href="#/" className={styles.topLink}>
          Текущая версия
        </a>
      </header>
      <main id="p73-main" ref={main} className={styles.main}>
        {current === 0 ? (
          <Opening
            returning={started()}
            onStart={() => {
              try {
                localStorage.setItem(STARTED, '1');
              } catch {
                /* ignore */
              }
              window.location.hash = '#/p73/1';
            }}
            onRecruiter={() => {
              window.location.hash = '#/workflow';
            }}
          />
        ) : (
          <ChapterOne />
        )}
      </main>
    </div>
  );
}
