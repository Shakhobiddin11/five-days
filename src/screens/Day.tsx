import type { Dispatch } from 'react';
import { COPY } from '../content/copy.ru';
import { dayStories, decisionCopy } from '../content/decisionsCopy.ru';
import { FEATURES, LAYERS } from '../content/scenario.ru';
import type { Action } from '../engine/actions';
import { canAdvance, executorFor, hoursBreakdown } from '../engine/selectors';
import { STEP_IDS, type RunState } from '../engine/types';
import { DayOneChoices, DayTwoChoices } from '../journey/Days12';
import {
  Day3Decisions,
  Day4Decisions,
  Day5Decisions,
} from '../journey/Days345';
import type { PreflightFinding } from '../qa/runPreflight';
import styles from './Screens.module.css';

function daySummary(day: number, state: RunState) {
  switch (day) {
    case 1:
      return `Функций в плане: ${state.kept.length} из ${FEATURES.length}.`;
    case 2: {
      const ai = state.kept.filter(
        (id) => executorFor(state, id) === 'ai',
      ).length;
      return `Задач для AI: ${ai}. Для вас: ${state.kept.length - ai}.`;
    }
    case 3: {
      const ai = state.kept.filter(
        (id) => executorFor(state, id) === 'ai',
      ).length;
      const reviewed =
        state.reviewed.length + Number(state.featuredReview === 'found');
      return ai > 0
        ? `Проверено задач AI: ${reviewed} из ${ai}.`
        : 'В этом плане сборка выполнена вручную.';
    }
    case 4:
      return `Выбрано слоёв: ${state.layers.length} из ${LAYERS.length}. На качество: ${decisionCopy.hours(hoursBreakdown(state).layers)}.`;
    default:
      return '';
  }
}

export function Day({
  day,
  state,
  dispatch,
  onRelease,
}: {
  day: number;
  state: RunState;
  dispatch: Dispatch<Action>;
  onRelease: (findings?: readonly PreflightFinding[]) => void;
}) {
  const gate = canAdvance(state, STEP_IDS[day]);
  const guidance = gate.allowed ? undefined : COPY.gateGuidance[day - 1];
  const choices = { state, dispatch };
  const previous = STEP_IDS[day - 1];
  const story = dayStories[day - 1]!;
  return (
    <section className={styles.page}>
      <header className={styles.dayHeader}>
        <h1 tabIndex={-1}>{COPY.dayTitles[day - 1]}</h1>
        <p className={styles.dayContext}>{story.context}</p>
        <p className={styles.dayMission}>{story.action}</p>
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
          <div className={styles.nextDay} role="group" aria-label="Итог дня">
            <div className={styles.dayHandoff}>
              <p>
                <strong>{daySummary(day, state)}</strong>
              </p>
              <p className={styles.nextNote}>{'next' in story && story.next}</p>
            </div>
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
