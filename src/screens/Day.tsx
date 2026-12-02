import type { Dispatch, ReactNode } from 'react';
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
  deviceControls,
}: {
  day: number;
  state: RunState;
  dispatch: Dispatch<Action>;
  deviceControls: ReactNode;
}) {
  const gate = canAdvance(state, STEP_IDS[day]);
  const choices = { state, dispatch };
  const previous = STEP_IDS[day - 1];
  return (
    <section className={styles.page}>
      <h1 tabIndex={-1}>{COPY.dayTitles[day - 1]}</h1>
      <div className={styles.decisions}>
        {deviceControls}
        {day === 1 && <DayOneChoices {...choices} />}
        {day === 2 && <DayTwoChoices {...choices} />}
        {day === 3 && <Day3Decisions {...choices} />}
        {day === 4 && <Day4Decisions {...choices} />}
        {day === 5 && (
          <Day5Decisions
            {...choices}
            onRelease={() => dispatch({ type: 'RELEASE' })}
          />
        )}
      </div>
      {day < 5 && (
        <div className={styles.actions}>
          <button
            type="button"
            className="button"
            disabled={!gate.allowed}
            aria-describedby={gate.reason ? 'day-gate-reason' : undefined}
            onClick={() => dispatch({ type: 'ADVANCE' })}
          >
            {COPY.next}
          </button>
        </div>
      )}
      {gate.reason && (
        <p className={styles.gate} id="day-gate-reason">
          {gate.reason}
        </p>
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
    </section>
  );
}
