import { COPY } from '../content/copy.ru';
import type { Route, RouteParams } from '../app/router';
import styles from './Screens.module.css';

export function Day({
  day,
  navigate,
}: {
  day: number;
  navigate: (route: Route, params?: RouteParams) => void;
}) {
  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>{COPY.daySlate(day)}</p>
      <h1 tabIndex={-1}>{COPY.dayTitles[day - 1]}</h1>
      <p className={styles.placeholder}>{COPY.mechanics}</p>
      <div className={styles.actions}>
        <button
          className="button"
          onClick={() =>
            day === 5 ? navigate('release') : navigate('day', { day: day + 1 })
          }
        >
          {day === 5 ? COPY.ship : COPY.next}
        </button>
      </div>
    </section>
  );
}
