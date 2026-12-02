import { useState, type Dispatch } from 'react';
import { Provenance } from '../components/Provenance';
import { BUDGET_HOURS, FEATURES } from '../content/scenario.ru';
import type { Action } from '../engine/actions';
import {
  executorFor,
  hoursBreakdown,
  hoursLeft,
  hoursUsed,
  manualHours,
  minBuildHours,
} from '../engine/selectors';
import type { AiTool, Executor, RunState } from '../engine/types';
import styles from './Days12.module.css';

type ChoiceProps = {
  state: RunState;
  dispatch: Dispatch<Action>;
};

const hoursFormat = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 1,
});
const hours = (value: number) => hoursFormat.format(value) + '\u00a0ч';
const requiredFeatures = FEATURES.filter(({ mandatory }) => mandatory);
const optionalFeatures = FEATURES.filter(({ mandatory }) => !mandatory);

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
  const [feedback, setFeedback] = useState('');
  const estimate = manualHours(state);
  const aiMinimum = minBuildHours(state);
  const retained = optionalFeatures.filter(({ id }) =>
    state.kept.includes(id),
  ).length;

  return (
    <div className={styles.choices}>
      <p className={styles.hint}>
        Выберите дополнительные функции для релиза. То, что требуется по
        заданию, уже включено.
      </p>
      <div
        className={styles.estimate}
        data-over-budget={aiMinimum > BUDGET_HOURS}
      >
        <p className={styles.estimateLine}>
          <strong>Бюджет на неделю: {hours(BUDGET_HOURS)}</strong>
          <Provenance kind="model" />
        </p>
        <dl className={styles.costs}>
          <div>
            <dt>Сборка вручную</dt>
            <dd>{hours(estimate)}</dd>
          </div>
          <div>
            <dt>Минимум с AI</dt>
            <dd>{hours(aiMinimum)}</dd>
          </div>
        </dl>
        <p className={styles.hint}>
          {aiMinimum > BUDGET_HOURS
            ? 'Даже с AI сборка превышает бюджет. Уберите часть дополнительных функций.'
            : estimate > BUDGET_HOURS
              ? 'Вручную весь объём не помещается. Можно сократить его сейчас или распределить задачи с AI на следующем этапе.'
              : 'Этот объём можно собрать вручную. Делегирование оставит больше часов на ревью и качество.'}
        </p>
      </div>
      <section aria-labelledby="optional-scope" className={styles.scope}>
        <div className={styles.sectionHead}>
          <h2 id="optional-scope">Дополнительные функции</h2>
          <span className={styles.hours}>
            В релизе {retained} из {optionalFeatures.length}
          </span>
        </div>
        <p className={styles.feedback} role="status">
          {feedback}
        </p>
        <ul className={styles.features}>
          {optionalFeatures.map((feature) => {
            const kept = state.kept.includes(feature.id);
            const titleId = 'scope-title-' + feature.id;
            const summaryId = 'scope-summary-' + feature.id;
            const hoursId = 'scope-hours-' + feature.id;
            const stateId = 'scope-state-' + feature.id;
            const description = `${summaryId} ${hoursId} ${stateId}`;
            return (
              <li key={feature.id}>
                <button
                  type="button"
                  className={styles.featureCard}
                  aria-labelledby={titleId}
                  aria-describedby={description}
                  aria-pressed={kept}
                  onClick={() => {
                    dispatch({ type: 'TOGGLE_FEATURE', feature: feature.id });
                    setFeedback(
                      kept
                        ? `Убрано: ${feature.title}. Вручную на ${hours(feature.hours.self)} меньше.`
                        : `Добавлено: ${feature.title}. Вручную на ${hours(feature.hours.self)} больше.`,
                    );
                  }}
                >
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
                    {kept ? 'В релизе · убрать' : 'Вне релиза · вернуть'}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      <details className={styles.mandatory}>
        <summary>
          Обязательные функции · {requiredFeatures.length} включено
        </summary>
        <ul className={styles.mandatoryList}>
          {requiredFeatures.map((feature) => (
            <li key={feature.id}>
              <strong>{feature.title}</strong>
              <p>{feature.summary}</p>
              <p>
                {feature.mandatoryReason} · {hours(feature.hours.self)} вручную
              </p>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

export function DayTwoChoices({ state, dispatch }: ChoiceProps) {
  const [feedback, setFeedback] = useState('');
  const kept = FEATURES.filter(({ id }) => state.kept.includes(id));
  const assignedToAi = kept.filter(({ id }) => executorFor(state, id) === 'ai');
  const left = hoursLeft(state);
  const saved = manualHours(state) - hoursBreakdown(state).build;
  const recommendation = kept
    .filter(({ id }) => executorFor(state, id) === 'self')
    .sort((a, b) => b.hours.self - b.hours.ai - (a.hours.self - a.hours.ai))
    .at(0);

  function setAll(executor: Executor) {
    for (const { id } of kept)
      dispatch({ type: 'SET_EXECUTOR', feature: id, executor });
    setFeedback(
      executor === 'ai'
        ? 'Все задачи поручены AI. Назначения можно поменять по одной. На следующем этапе проверьте результат.'
        : 'Все задачи назначены вам. Чтобы сэкономить часы, переведите часть задач на AI.',
    );
  }

  return (
    <div className={styles.choices}>
      <p className={styles.hint}>
        Назначьте исполнителя каждой задаче. AI ускоряет сборку, а на следующем
        этапе вы решите, что проверить.
      </p>
      <div className={styles.estimate} data-over-budget={left < 0}>
        <p className={styles.estimateLine}>
          <strong>
            План: {hours(hoursUsed(state))} из {hours(BUDGET_HOURS)}
          </strong>
          <Provenance kind="model" />
        </p>
        <p>
          {left < 0
            ? `Сверх бюджета на ${hours(-left)}.`
            : `Осталось ${hours(left)}.`}{' '}
          AI экономит {hours(saved)} на сборке.
        </p>
        {left < 0 && (
          <div className={styles.recovery}>
            {recommendation && (
              <p>
                Самая заметная экономия сейчас — «{recommendation.title}».
                Поручение AI сэкономит{' '}
                {hours(recommendation.hours.self - recommendation.hours.ai)}.
              </p>
            )}
            <button
              type="button"
              className="button button-secondary"
              onClick={() => dispatch({ type: 'GO_TO_STEP', step: 'day1' })}
            >
              Сократить объём
            </button>
          </div>
        )}
      </div>
      <div
        className={styles.bulk}
        aria-label="Назначения для всех задач"
        role="group"
      >
        <button
          type="button"
          className="button button-secondary"
          disabled={assignedToAi.length === kept.length}
          onClick={() => setAll('ai')}
        >
          Поручить всё AI
        </button>
        <button
          type="button"
          className="button button-secondary"
          disabled={assignedToAi.length === 0}
          onClick={() => setAll('self')}
        >
          Назначить всё себе
        </button>
      </div>
      <p className={styles.feedback} role="status">
        {feedback}
      </p>
      <ul className={styles.delegation} aria-label="Задачи в релизе">
        {kept.map((feature) => {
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
                      onChange={() => {
                        dispatch({
                          type: 'SET_EXECUTOR',
                          feature: feature.id,
                          executor: 'self',
                        });
                        setFeedback(
                          `Вам назначено: ${feature.title}. Стоимость сборки увеличилась на ${hours(feature.hours.self - feature.hours.ai)}.`,
                        );
                      }}
                    />
                    <span className={styles.segmentCopy}>
                      Я
                      <span className={styles.hours}>
                        {hours(feature.hours.self)}
                      </span>
                      <span className={styles.selection} aria-hidden="true">
                        ✓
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
                      onChange={() => {
                        dispatch({
                          type: 'SET_EXECUTOR',
                          feature: feature.id,
                          executor: 'ai',
                        });
                        setFeedback(
                          `AI назначено: ${feature.title}. Экономия на сборке — ${hours(feature.hours.self - feature.hours.ai)}. Ревью ещё впереди.`,
                        );
                      }}
                    />
                    <span className={styles.segmentCopy}>
                      AI
                      <span className={styles.hours}>
                        {hours(feature.hours.ai)}
                      </span>
                      <span className={styles.selection} aria-hidden="true">
                        ✓
                      </span>
                      <span className={styles.tool}>{tool.name}</span>
                    </span>
                  </label>
                </div>
                <p id={profileId} className={styles.profile}>
                  {tool.profile} Экономия{' '}
                  {hours(feature.hours.self - feature.hours.ai)}.
                </p>
              </fieldset>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
