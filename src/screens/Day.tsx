import type { Dispatch } from 'react';
import { COPY } from '../content/copy.ru';
import type { Action } from '../engine/actions';
import { canAdvance } from '../engine/selectors';
import { STEP_IDS, type RunState } from '../engine/types';
import { DayOneChoices, DayTwoChoices } from '../journey/Days12';
import {
  Day3Decisions,
  Day4Decisions,
  Day5Decisions,
} from '../journey/Days345';
import styles from './Screens.module.css';

export function Day({
  day,
  state,
  dispatch,
  onRelease,
}: {
  day: number;
  state: RunState;
  dispatch: Dispatch<Action>;
  onRelease: () => void;
}) {
  const gate = canAdvance(state, STEP_IDS[day]);
  const guidance = gate.allowed ? undefined : COPY.gateGuidance[day - 1];
  const choices = { state, dispatch };
  const previous = STEP_IDS[day - 1];
  return (
    <section className={styles.page}>
      <header className={styles.dayHeader}>
        <h1 tabIndex={-1}>{COPY.dayTitles[day - 1]}</h1>
        <p>{COPY.dayLeads[day - 1]}</p>
      </header>
      <div className={styles.decisions}>
        {day === 1 && <DayOneChoices {...choices} />}
        {day === 2 && <DayTwoChoices {...choices} />}
        {day === 3 && <Day3Decisions {...choices} />}
        {day === 4 && <Day4Decisions {...choices} />}
        {day === 5 && <Day5Decisions {...choices} onRelease={onRelease} />}
      </div>
      <footer className={styles.dayActions}>
        {guidance && (
          <p className={styles.gate} id="day-gate-reason">
            {guidance}
          </p>
        )}
        {day < 5 && (
          <div className={styles.nextDay}>
            <p className={styles.nextNote}>{COPY.nextSteps[day - 1]}</p>
            <button
              type="button"
              className="button"
              disabled={!gate.allowed}
              aria-describedby={guidance ? 'day-gate-reason' : undefined}
              onClick={() => dispatch({ type: 'ADVANCE' })}
            >
              {COPY.next}
            </button>
          </div>
        )}
        {previous && previous !== 'intro' && (
          <button
            type="button"
            className={`button button-secondary ${styles.previousDay}`}
            onClick={() => dispatch({ type: 'GO_TO_STEP', step: previous })}
          >
            К предыдущему дню
          </button>
        )}
      </footer>
    </section>
  );
}
