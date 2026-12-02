import { buildHash } from '../app/router';
import { COPY } from '../content/copy.ru';
import { evidenceSourceUrl } from '../content/evidence';
import { LINKS } from '../content/links';
import { FEATURES, LAYER_BY_ID } from '../content/scenario.ru';
import { MY_WEEK_FINAL } from '../engine/presets';
import {
  assembledFindings,
  executorFor,
  previewState,
} from '../engine/selectors';
import type { PreviewState, RunState } from '../engine/types';
import { counted, finaleCopy as copy } from '../finale/finaleCopy.ru';
import { ShareResult } from '../finale/ShareResult';
import { WeekComparison } from '../finale/WeekComparison';
import { DeviceFrame } from '../preview/DeviceFrame';
import styles from '../finale/Finale.module.css';

type Props = {
  state: RunState;
  query: string;
  device: PreviewState['device'];
  onDeviceChange: (device: PreviewState['device']) => void;
  onRestart: () => void;
  onRevisit: () => void;
};

const taskForms = ['задачу', 'задачи', 'задач'] as const;
const layerForms = ['слой', 'слоя', 'слоёв'] as const;
const riskForms = ['риск', 'риска', 'рисков'] as const;

export function Finale({
  state,
  query,
  device,
  onDeviceChange,
  onRestart,
  onRevisit,
}: Props) {
  const personal = state.mode === 'play';
  const features = FEATURES.filter(({ id }) => state.kept.includes(id));
  const ai = features.filter(({ id }) => executorFor(state, id) === 'ai');
  const reviewed = ai.filter(
    ({ id }) =>
      state.reviewed.includes(id) ||
      (id === 'journey' && state.featuredReview === 'found'),
  );
  const findings = assembledFindings(state);
  const accepted = findings.filter(({ status }) => status === 'accepted');
  const scope = `${features.length} из ${FEATURES.length} функций`;
  const ending = findings.length
    ? `после выпуска осталось ${counted(findings.length, ['замечание', 'замечания', 'замечаний'])}`
    : 'после выпуска замечаний не осталось';
  const summary = personal
    ? `Ты выпустил ${scope}, поручил AI ${counted(ai.length, taskForms)} и проверил ${reviewed.length}; ${ending}.`
    : `Результат модели недели: ${scope}, AI получил ${counted(ai.length, taskForms)}, на ревью проверено ${reviewed.length}.`;
  const reasons = [
    {
      title: copy.reasonScope,
      text: personal
        ? `Ты оставил ${scope}. Решение о том, что войдёт в релиз, ты принял до распределения задач.`
        : `В модели оставлено ${scope}. На реальном проекте я отложил подключение игровых экранов до готовности движка и превью.`,
      label: copy.evidenceScope,
      url: copy.scopeUrl,
    },
    {
      title: copy.reasonReview,
      text: personal
        ? `AI получил ${counted(ai.length, taskForms)}, на ревью ты проверил ${reviewed.length}. Эти два решения отдельно влияют на часы и замечания.`
        : `AI получил ${counted(ai.length, taskForms)}. В проекте результат Codex проверял Claude Code, а исправления прошли браузерные тесты.`,
      label: copy.evidenceReview,
      url: copy.reviewUrl,
    },
    {
      title: copy.reasonQuality,
      text: personal
        ? `В твоём релизе ${counted(state.layers.length, layerForms)} качества. Ты ${state.preflightRun ? 'проверил превью' : 'пропустил проверку превью'} и ${accepted.length ? `принял ${counted(accepted.length, riskForms)}` : 'не принял ни одного риска'}.`
        : 'В модели риски зависят от включённых слоёв. В проекте мы измерили каждое замечание в браузере и сверили его источник с моделью.',
      label: copy.evidenceQuality,
      url: copy.qualityUrl,
    },
  ];

  return (
    <article className={styles.finale}>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>
          {!personal && MY_WEEK_FINAL
            ? 'Моя неделя, переложенная на модель'
            : copy.stamp}
        </p>
        <h1 tabIndex={-1}>{COPY.release}</h1>
        <p className={styles.summary} data-finale-summary>
          {summary}
        </p>
        <span className={styles.model}>{copy.model}</span>
        {!personal && !MY_WEEK_FINAL && import.meta.env.DEV && (
          <p>Черновик: моя неделя ещё не заполнена</p>
        )}
      </header>

      <section className={styles.section} aria-labelledby="finale-shipped">
        <h2 id="finale-shipped">{copy.shipped}</h2>
        <div className={styles.shipped}>
          <div className={styles.shipPreview}>
            <DeviceFrame
              state={previewState(state, device)}
              onDeviceChange={onDeviceChange}
            />
          </div>
          <div className={styles.manifest}>
            <section aria-labelledby="shipped-features">
              <h3 id="shipped-features">{copy.features}</h3>
              <ul aria-labelledby="shipped-features">
                {features.map(({ id, title }) => (
                  <li key={id}>{title}</li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="shipped-layers">
              <h3 id="shipped-layers">{copy.layers}</h3>
              {state.layers.length > 0 ? (
                <ul>
                  {state.layers.map((id) => (
                    <li key={id}>{LAYER_BY_ID[id].title}</li>
                  ))}
                </ul>
              ) : (
                <p>{copy.noLayers}</p>
              )}
            </section>
            <section aria-labelledby="shipped-risks">
              <h3 id="shipped-risks">{copy.accepted}</h3>
              {accepted.length > 0 ? (
                <ul>
                  {accepted.map(({ key, title }) => (
                    <li key={key}>{title}</li>
                  ))}
                </ul>
              ) : (
                <p>{copy.noRisks}</p>
              )}
            </section>
          </div>
        </div>
      </section>

      <WeekComparison state={state} />

      <section className={styles.section} aria-labelledby="finale-reasons">
        <h2 id="finale-reasons">{copy.reasons}</h2>
        <span className={styles.model}>{copy.model}</span>
        <div className={styles.reasons}>
          {reasons.map(({ title, text, label, url }) => (
            <article className={styles.reason} key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
              {url && (
                <a className={styles.receiptLink} href={url}>
                  <span className={styles.real}>{copy.real}</span>
                  {label}
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <ShareResult key={query} state={state} />
        <div className={styles.footerActions}>
          <button
            type="button"
            className="button button-secondary"
            onClick={onRestart}
          >
            {copy.restart}
          </button>
          {personal && (
            <button
              type="button"
              className="button button-secondary"
              onClick={onRevisit}
            >
              {copy.revisit}
            </button>
          )}
        </div>
        <nav className={styles.links} aria-label="Материалы проекта">
          <a href={buildHash('workflow', {}, query)}>{copy.workflow}</a>
          <a href={buildHash('stack', {}, query)}>{copy.stack}</a>
          {LINKS.github && <a href={LINKS.github}>{copy.github}</a>}
          {LINKS.worklog && (
            <a href={evidenceSourceUrl('AI_WORKLOG.md') ?? LINKS.worklog}>
              {copy.worklog}
            </a>
          )}
        </nav>
      </footer>
    </article>
  );
}
