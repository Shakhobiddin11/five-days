import { useState } from 'react';
import { RunProvider, useRun } from '../app/RunProvider';
import { BUDGET_HOURS, FEATURES, LAYERS } from '../content/scenario.ru';
import {
  ALL_AI_NO_REVIEW,
  ALL_SELF_MIN,
  BALANCED_CLEAN,
  createRun,
  MAX_FEATURES,
  MY_WEEK,
  MY_WEEK_FINAL,
} from '../engine/presets';
import {
  canAdvance,
  hoursUsed,
  needsFeaturedReview,
  predictedFindings,
  previewState,
} from '../engine/selectors';
import { STEP_IDS, type PreviewState, type StepId } from '../engine/types';
import { DeviceFrame, getDefaultPreviewDevice } from '../preview/DeviceFrame';
import styles from './PreviewPlayground.module.css';

const hashForStep = () => '#/dev/preview';
const stepLabel: Record<StepId, string> = {
  intro: 'Вступление',
  day1: 'День 1',
  day2: 'День 2',
  day3: 'День 3',
  day4: 'День 4',
  day5: 'День 5',
  finale: 'Финал',
};
const stageLabel: Record<PreviewState['stage'], string> = {
  empty: 'Пустой кадр',
  wireframe: 'Каркас',
  content: 'Наполнение',
  assembled: 'Сборка',
};
const presets = [
  { label: 'Начальный запуск', state: createRun },
  { label: 'Без ревью', state: () => ALL_AI_NO_REVIEW },
  { label: 'С ревью и слоями', state: () => BALANCED_CLEAN },
  { label: 'Минимум вручную', state: () => ALL_SELF_MIN },
  { label: 'Все функции', state: () => MAX_FEATURES },
  { label: 'Моя неделя (черновик)', state: () => MY_WEEK },
];
const number = new Intl.NumberFormat('ru-RU');

function Playground() {
  const { state, invalid, dispatch } = useRun();
  const [device, setDevice] = useState(() =>
    getDefaultPreviewDevice(window.innerWidth),
  );
  const preview = previewState(state, device);
  const gate = canAdvance(state);
  const used = hoursUsed(state);
  const findings = predictedFindings(state);
  const assembling = state.step === 'day4' || state.step === 'day5';

  return (
    <div className={styles.page}>
      <header className={styles.masthead}>
        <span>ПЯТЬ ДНЕЙ</span>
        <a href="#/">На главную</a>
      </header>
      <main>
        <header className={styles.title}>
          <p>ПЛОЩАДКА РАЗРАБОТКИ</p>
          <h1>Сборка превью</h1>
        </header>
        {invalid && (
          <p role="status" className={styles.notice}>
            Ссылка устарела — начнём заново
          </p>
        )}
        <div className={styles.layout}>
          <section aria-label="Превью" className={styles.preview}>
            <header className={styles.bar}>
              <h2>{stageLabel[preview.stage]}</h2>
              <span className={styles.badge}>МОДЕЛЬ</span>
            </header>
            <DeviceFrame state={preview} onDeviceChange={setDevice} debug />
          </section>
          <section aria-label="Управление запуском" className={styles.controls}>
            <div className={styles.bar}>
              <h2>{stepLabel[state.step]}</h2>
              <output aria-label="Потрачено часов">
                {number.format(used)} / {BUDGET_HOURS} ч
              </output>
            </div>
            <label className={styles.field}>
              Сценарий
              <select
                aria-label="Загрузить сценарий"
                value=""
                onChange={({ currentTarget }) => {
                  const preset = presets[Number(currentTarget.value)];
                  if (preset)
                    dispatch({ type: 'LOAD_RUN', state: preset.state() });
                }}
              >
                <option value="" disabled>
                  Выбрать сценарий
                </option>
                {presets.map(({ label }, i) => (
                  <option value={i} key={label}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              Этап
              <select
                value={state.step}
                onChange={({ currentTarget }) => {
                  const step = STEP_IDS.find(
                    (id) => id === currentTarget.value,
                  );
                  if (step) dispatch({ type: 'GO_TO_STEP', step });
                }}
              >
                {STEP_IDS.map((step, index) => (
                  <option
                    value={step}
                    key={step}
                    disabled={index > STEP_IDS.indexOf(state.furthest)}
                  >
                    {stepLabel[step]}
                  </option>
                ))}
              </select>
            </label>
            {state.mode === 'myWeek' && !MY_WEEK_FINAL && (
              <p className={styles.notice}>
                Черновик: моя неделя ещё не заполнена
              </p>
            )}
            {state.step === 'day1' && (
              <fieldset>
                <legend>Дополнительные блоки</legend>
                {FEATURES.filter((feature) => !feature.mandatory).map(
                  ({ id, title }) => (
                    <label className={styles.toggle} key={id}>
                      <input
                        type="checkbox"
                        checked={state.kept.includes(id)}
                        onChange={() =>
                          dispatch({ type: 'TOGGLE_FEATURE', feature: id })
                        }
                      />
                      {title}
                    </label>
                  ),
                )}
              </fieldset>
            )}
            {state.step === 'day2' && (
              <fieldset>
                <legend>Исполнители блоков</legend>
                {FEATURES.filter(({ id }) => state.kept.includes(id)).map(
                  ({ id, title }) => (
                    <label className={styles.field} key={id}>
                      {title}
                      <select
                        value={state.executors[id] ?? 'self'}
                        onChange={({ currentTarget }) =>
                          dispatch({
                            type: 'SET_EXECUTOR',
                            feature: id,
                            executor:
                              currentTarget.value === 'ai' ? 'ai' : 'self',
                          })
                        }
                      >
                        <option value="self">Я</option>
                        <option value="ai">AI</option>
                      </select>
                    </label>
                  ),
                )}
              </fieldset>
            )}
            {state.step === 'day3' &&
              needsFeaturedReview(state) &&
              state.featuredReview === 'pending' && (
                <button
                  className="button button-secondary"
                  onClick={() =>
                    dispatch({ type: 'SET_FEATURED_REVIEW', result: 'skipped' })
                  }
                >
                  Продолжить без ревью
                </button>
              )}
            {assembling && (
              <fieldset>
                <legend>Слои качества</legend>
                {LAYERS.map(({ id, title, hours }) => {
                  const enabled = state.layers.includes(id);
                  return (
                    <label className={styles.toggle} key={id}>
                      <input
                        type="checkbox"
                        checked={enabled}
                        disabled={!enabled && hours + used > BUDGET_HOURS}
                        onChange={() =>
                          dispatch({ type: 'TOGGLE_LAYER', layer: id })
                        }
                      />
                      {title} <small>{number.format(hours)} ч</small>
                    </label>
                  );
                })}
              </fieldset>
            )}
            {state.step !== 'day5' && state.step !== 'finale' && (
              <div className={styles.advance}>
                <button
                  className="button"
                  disabled={!gate.allowed}
                  onClick={() => dispatch({ type: 'ADVANCE' })}
                >
                  Следующий этап
                </button>
                {gate.reason && <small>{gate.reason}</small>}
              </div>
            )}
            <details className={styles.debug}>
              <summary>Состояние и прогноз · JSON</summary>
              <pre>{JSON.stringify({ state, findings }, null, 2)}</pre>
            </details>
          </section>
        </div>
      </main>
    </div>
  );
}

export default function PreviewPlayground() {
  return (
    <RunProvider hashForStep={hashForStep}>
      <Playground />
    </RunProvider>
  );
}
