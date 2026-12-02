import type { Dispatch } from 'react';
import { BUDGET_HOURS, FEATURES } from '../content/scenario.ru';
import type { Action } from '../engine/actions';
import { executorFor, latentDefects, manualHours } from '../engine/selectors';
import type { AiTool, RunState } from '../engine/types';
import styles from './Days12.module.css';

type ChoiceProps = {
  state: RunState;
  dispatch: Dispatch<Action>;
};

const hoursFormat = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 1,
});
const hours = (value: number) => hoursFormat.format(value) + '\u00a0ч';

const TOOL_PROFILES: Record<AiTool, { name: string; profile: string }> = {
  chatgpt: {
    name: 'ChatGPT',
    profile: 'Формулирует объяснения и варианты текста.',
  },
  codex: {
    name: 'Codex',
    profile: 'Реализует изменения в коде и запускает проверки.',
  },
  'claude-code': {
    name: 'Claude Code',
    profile: 'Разбирает исходники и проверяет решения.',
  },
};

export function DayOneChoices({ state, dispatch }: ChoiceProps) {
  const estimate = manualHours(state);
  const overBudget = estimate > BUDGET_HOURS;

  return (
    <div className={styles.choices}>
      <p className={styles.hint}>
        Оценка — если делать всё самому. Завтра решишь, что отдать AI.
      </p>
      <div className={styles.estimate} data-over-budget={overBudget}>
        <p className={styles.estimateLine} role="status">
          <strong>
            Оценка вручную: {hours(estimate)} / {hours(BUDGET_HOURS)}
          </strong>
          <span className={styles.model}>Модель</span>
        </p>
        <progress
          value={Math.min(estimate, BUDGET_HOURS)}
          max={BUDGET_HOURS}
          aria-hidden="true"
        />
        {overBudget && <p>Не влезает — придётся делегировать или резать.</p>}
      </div>
      <ul className={styles.features} aria-label="Объём релиза">
        {FEATURES.map((feature) => {
          const kept = state.kept.includes(feature.id);
          const titleId = 'scope-title-' + feature.id;
          const summaryId = 'scope-summary-' + feature.id;
          const hoursId = 'scope-hours-' + feature.id;
          const stateId = 'scope-state-' + feature.id;
          const description = `${summaryId} ${hoursId} ${stateId}`;
          const content = (
            <>
              <span className={styles.featureMeta}>
                <span
                  className={styles.blockIcon}
                  data-block={feature.previewBlock}
                  aria-hidden="true"
                />
                <span className={styles.hours} id={hoursId}>
                  {hours(feature.hours.self)}
                </span>
              </span>
              <strong className={styles.featureTitle} id={titleId}>
                {feature.title}
              </strong>
              <span className={styles.summary} id={summaryId}>
                {feature.summary}
              </span>
              <span className={styles.featureState} id={stateId}>
                {feature.mandatory
                  ? 'Обязательно'
                  : kept
                    ? 'В релизе'
                    : 'Вырезано'}
              </span>
            </>
          );

          return (
            <li key={feature.id}>
              {feature.mandatory ? (
                <details className={styles.mandatory}>
                  <summary
                    className={styles.featureCard}
                    aria-labelledby={titleId}
                    aria-describedby={description}
                  >
                    {content}
                  </summary>
                  <p className={styles.reason}>{feature.mandatoryReason}</p>
                </details>
              ) : (
                <button
                  type="button"
                  className={styles.featureCard}
                  aria-labelledby={titleId}
                  aria-describedby={description}
                  aria-pressed={kept}
                  onClick={() =>
                    dispatch({ type: 'TOGGLE_FEATURE', feature: feature.id })
                  }
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function DayTwoChoices({ state, dispatch }: ChoiceProps) {
  const latent = new Set(latentDefects(state));

  return (
    <div className={styles.choices}>
      <p className={styles.hint}>
        Назначь исполнителя каждой задаче.{' '}
        <span className={styles.model}>Модель</span>
      </p>
      <ul className={styles.delegation} aria-label="Задачи в релизе">
        {FEATURES.filter(({ id }) => state.kept.includes(id)).map((feature) => {
          const executor = executorFor(state, feature.id);
          const profileId = 'tool-profile-' + feature.id;
          const tool = TOOL_PROFILES[feature.aiTool];

          return (
            <li className={styles.row} key={feature.id}>
              <fieldset className={styles.assignment}>
                <legend>{feature.title}</legend>
                <div className={styles.segments}>
                  <label className={styles.segment}>
                    <input
                      type="radio"
                      name={feature.id}
                      value="self"
                      checked={executor === 'self'}
                      onChange={() =>
                        dispatch({
                          type: 'SET_EXECUTOR',
                          feature: feature.id,
                          executor: 'self',
                        })
                      }
                    />
                    <span className={styles.segmentCopy}>
                      Я
                      <span className={styles.hours}>
                        {hours(feature.hours.self)}
                      </span>
                    </span>
                  </label>
                  <label className={styles.segment}>
                    <input
                      type="radio"
                      name={feature.id}
                      value="ai"
                      checked={executor === 'ai'}
                      aria-describedby={profileId}
                      onChange={() =>
                        dispatch({
                          type: 'SET_EXECUTOR',
                          feature: feature.id,
                          executor: 'ai',
                        })
                      }
                    />
                    <span className={styles.segmentCopy}>
                      AI
                      <span className={styles.hours}>
                        {hours(feature.hours.ai)}
                      </span>
                      <span className={styles.tool}>{tool.name}</span>
                    </span>
                  </label>
                </div>
                <p id={profileId} className={styles.profile}>
                  {tool.profile}
                </p>
              </fieldset>
              {latent.has(feature.aiFailure.defect) && (
                <details className={styles.risk}>
                  <summary>
                    <span className={styles.dot} aria-hidden="true" />
                    Риск AI
                  </summary>
                  <p>Результат AI ещё никто не проверял.</p>
                </details>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
