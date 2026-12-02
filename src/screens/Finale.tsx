import { COPY } from '../content/copy.ru';
import { hoursUsed } from '../engine/selectors';
import type { RunState } from '../engine/types';
import styles from './Screens.module.css';

export function Finale({
  state,
  onRevisit,
}: {
  state: RunState;
  onRevisit: () => void;
}) {
  return (
    <section className={styles.page}>
      <h1 tabIndex={-1}>{COPY.release}</h1>
      <p className={styles.placeholder}>
        Модель · {String(hoursUsed(state)).replace('.', ',')} ч · В релизе
        функций: {state.kept.length}
      </p>
      {state.mode === 'play' && (
        <>
          <p>Принято рисков: {state.accepted.length}</p>
          <div className={styles.actions}>
            <button
              type="button"
              className="button button-secondary"
              onClick={onRevisit}
            >
              Вернуться к плану
            </button>
          </div>
        </>
      )}
    </section>
  );
}
