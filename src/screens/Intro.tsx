import { COPY } from '../content/copy.ru';
import type { Route } from '../app/router';
import styles from './Screens.module.css';

export function Intro({
  navigate,
}: {
  navigate: (route: Route, params?: { day?: number }) => void;
}) {
  return (
    <section className={styles.intro}>
      <p className={styles.eyebrow}>{COPY.date}</p>
      <h1 className={styles.display} tabIndex={-1}>
        {COPY.headline}
      </h1>
      <p className={styles.lead}>{COPY.lead}</p>
      <p className={styles.brief}>{COPY.brief}</p>
      <div className={styles.actions}>
        <button className="button" onClick={() => navigate('day', { day: 1 })}>
          {COPY.start}
        </button>
        <button
          className="button button-secondary"
          onClick={() => navigate('finale')}
        >
          {COPY.watch}
        </button>
      </div>
      <p className={styles.honesty}>{COPY.honesty}</p>
    </section>
  );
}
