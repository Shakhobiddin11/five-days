import { useState, type Dispatch } from 'react';
import { Provenance } from '../components/Provenance';
import { decisionCopy as copy, layerBefore } from '../content/decisionsCopy.ru';
import { LAYERS } from '../content/scenario.ru';
import type { Action } from '../engine/actions';
import { hoursBreakdown, hoursLeft } from '../engine/selectors';
import type { RunState } from '../engine/types';
import { budgetReason } from './FlawHunt';
import styles from './Days345.module.css';

export { Day3Decisions } from '../chapters/three/ReviewDecisions';
export { Day5Decisions } from '../chapters/five/Verification';

type DecisionsProps = { state: RunState; dispatch: Dispatch<Action> };

export function Day4Decisions({ state, dispatch }: DecisionsProps) {
  const [feedback, setFeedback] = useState('');
  const left = hoursLeft(state);
  const blocked = LAYERS.some(
    ({ id, hours }) =>
      !state.layers.includes(id) && Boolean(budgetReason(hours, left)),
  );
  return (
    <div className={styles.group}>
      <div className={styles.card}>
        <div className={styles.row}>
          <p>
            <strong>Доступно {copy.hours(Math.max(0, left))}</strong> · на
            качество {copy.hours(hoursBreakdown(state).layers)}
          </p>
          <Provenance kind="model" />
        </div>
        <p className={styles.feedback} role="status">
          {feedback}
        </p>
      </div>
      {LAYERS.map(({ id, title, summary, hours }) => {
        const enabled = state.layers.includes(id);
        const reason = enabled ? '' : budgetReason(hours, left);
        const reasonId = 'layer-budget-' + id;
        return (
          <article
            key={id}
            className={styles.card}
            data-layer-choice={
              enabled ? 'enabled' : reason ? 'unavailable' : 'available'
            }
          >
            <label className={styles.toggle}>
              <input
                type="checkbox"
                checked={enabled}
                disabled={!!reason}
                aria-describedby={reason ? reasonId : undefined}
                onChange={() => {
                  dispatch({ type: 'TOGGLE_LAYER', layer: id });
                  setFeedback(
                    enabled
                      ? `Слой «${title}» выключен. Освободилось ${copy.hours(hours)}.`
                      : `Слой «${title}» включён. Остаток: ${copy.hours(left)} → ${copy.hours(left - hours)}.`,
                  );
                }}
              />
              <span className={styles.toggleIndicator} aria-hidden="true" />
              {title} · +{copy.hours(hours)}
            </label>
            <div className={styles.layerEffect}>
              <p data-current={!enabled}>
                <strong>{enabled ? 'Если снять' : 'Сейчас без слоя'}</strong>
                {layerBefore[id]}
              </p>
              <p data-current={enabled}>
                <strong>{enabled ? 'Сейчас со слоем' : 'Если включить'}</strong>
                {summary}
              </p>
            </div>
            {reason && (
              <p id={reasonId} className={styles.reason}>
                {reason}
              </p>
            )}
          </article>
        );
      })}
      {blocked && (
        <div className={styles.card}>
          <p>
            Освободите часы, сняв выбранный слой, или пересмотрите назначения и
            объём релиза.
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => dispatch({ type: 'GO_TO_STEP', step: 'day2' })}
            >
              Пересмотреть назначения
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
