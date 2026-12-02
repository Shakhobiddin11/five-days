import { buildHash } from '../app/router';
import { AuthorContacts } from '../components/AuthorContacts';
import { Provenance } from '../components/Provenance';
import { AUTHOR } from '../content/author.ru';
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

const taskForms = ['задача', 'задачи', 'задач'] as const;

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
  const summary = `В релизе ${scope}. AI — ${counted(ai.length, taskForms)}, на ревью проверено ${reviewed.length}.`;
  const ending = findings.length
    ? `В модели осталось ${counted(findings.length, ['замечание', 'замечания', 'замечаний'])}.`
    : 'В модели не осталось замечаний.';
  const optionalCount = features.filter(({ mandatory }) => !mandatory).length;
  const parallels = [
    optionalCount > 0
      ? 'Вы расширили базовый релиз. У такого выбора есть цена: меньше времени остаётся на проверки.'
      : 'Вы тоже оставили в релизе только основные функции и сохранили время на проверки.',
    ai.length > reviewed.length
      ? 'В вашем плане есть задачи AI без ревью. Независимая проверка помогает отловить ошибки в таких задачах.'
      : ai.length > 0
        ? 'Вы также предусмотрели проверку каждой задачи AI.'
        : 'Вы выбрали ручную сборку. При делегировании стоит выделять время на отдельное ревью.',
    state.preflightRun
      ? 'В вашей неделе тоже есть проверка в браузере: она измеряла дефекты макета.'
      : 'В вашей неделе наблюдения о дефектах остались на уровне прогноза по плану.',
  ];

  return (
    <article className={styles.finale}>
      <header className={styles.hero}>
        <h1 tabIndex={-1}>{personal ? COPY.release : copy.projectHeading}</h1>
        <p className={styles.byline}>
          <strong>{AUTHOR.name}</strong> <span>{AUTHOR.role}</span>
        </p>
        {personal && (
          <div className={styles.summary}>
            <Provenance kind="model" />
            <p data-finale-summary>{summary}</p>
            <p>{state.preflightRun ? ending : copy.unchecked}</p>
          </div>
        )}
      </header>

      <section
        className={styles.reasonsSection}
        aria-labelledby="finale-reasons"
      >
        <div className={styles.sectionHeading}>
          <h2 id="finale-reasons">{copy.reasons}</h2>
          <Provenance kind="real" />
        </div>
        <div className={styles.reasons}>
          {copy.reasonsList.map(({ title, description, sources }, index) => (
            <article className={styles.reason} key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
              {personal && (
                <p className={styles.parallel}>{parallels[index]}</p>
              )}
              <details className={styles.sources}>
                <summary aria-label={`${copy.reasonSources} · ${title}`}>
                  {copy.reasonSources}
                </summary>
                <ul>
                  {sources.map(
                    ([label, url]) =>
                      url && (
                        <li key={label}>
                          <a className={styles.receiptLink} href={url}>
                            {label}
                          </a>
                        </li>
                      ),
                  )}
                </ul>
              </details>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.contact} aria-labelledby="finale-contact">
        <h2 id="finale-contact">Связаться со мной</h2>
        <AuthorContacts variant="compact" />
      </section>

      <details className={styles.fold}>
        <summary>
          <h2>
            {copy.shipped}
            <small>{copy.shippedContents}</small>
          </h2>
        </summary>
        {!personal && (
          <div className={styles.summary}>
            <Provenance kind="model" />
            <p data-finale-summary>{summary}</p>
            {!MY_WEEK_FINAL && import.meta.env.DEV && (
              <p>Черновик: моя неделя ещё не заполнена</p>
            )}
          </div>
        )}
        <div className={styles.shipped}>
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
          <div className={styles.shipPreview}>
            <p>{copy.previewNote}</p>
            <DeviceFrame
              state={previewState(state, device)}
              onDeviceChange={onDeviceChange}
            />
          </div>
        </div>
      </details>

      <details className={styles.fold}>
        <summary>
          <h2>{copy.compare}</h2>
        </summary>
        <WeekComparison state={state} />
      </details>

      <footer className={styles.footer}>
        <ShareResult key={query} state={state} />
        <div className={styles.footerActions}>
          <button
            type="button"
            className="button button-secondary"
            onClick={onRestart}
          >
            {personal ? copy.restart : copy.startOver}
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
