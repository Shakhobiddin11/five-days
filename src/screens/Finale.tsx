import { useRef } from 'react';
import { buildHash } from '../app/router';
import { Recap } from '../chapters/finale/Recap';
import { Refs } from '../chapters/kit/Reveal';
import { REASONS } from '../chapters/story/reasons.ru';
import { AuthorContacts } from '../components/AuthorContacts';
import { Provenance } from '../components/Provenance';
import { AUTHOR } from '../content/author.ru';
import { decisionCopy } from '../content/decisionsCopy.ru';
import { evidenceSourceUrl } from '../content/evidence';
import { LINKS } from '../content/links';
import { FEATURES, LAYER_BY_ID } from '../content/scenario.ru';
import { MY_WEEK_FINAL } from '../engine/presets';
import {
  assembledFindings,
  executorFor,
  hoursUsed,
  previewState,
} from '../engine/selectors';
import type { PreviewState, RunState } from '../engine/types';
import { counted, finaleCopy as copy } from '../finale/finaleCopy.ru';
import { ShareResult } from '../finale/ShareResult';
import { WeekComparison } from '../finale/WeekComparison';
import { DeviceFrame } from '../preview/DeviceFrame';
import type { PreflightFinding } from '../qa/runPreflight';
import { ReleaseCue } from './Release';
import styles from '../finale/Finale.module.css';

type Props = {
  state: RunState;
  query: string;
  device: PreviewState['device'];
  onDeviceChange: (device: PreviewState['device']) => void;
  onRestart: () => void;
  onRevisit: () => void;
  showReleaseCue?: boolean;
  preflightFindings?: readonly PreflightFinding[];
};

const taskForms = ['задача', 'задачи', 'задач'] as const;
const featureForms = ['функцию', 'функции', 'функций'] as const;
const riskForms = ['риск', 'риска', 'рисков'] as const;

export function Finale({
  state,
  query,
  device,
  onDeviceChange,
  onRestart,
  onRevisit,
  showReleaseCue,
  preflightFindings,
}: Props) {
  const reasonHeading = useRef<HTMLHeadingElement>(null);
  const personal = state.mode === 'play';
  const features = FEATURES.filter(({ id }) => state.kept.includes(id));
  const ai = features.filter(({ id }) => executorFor(state, id) === 'ai');
  const reviewed = ai.filter(
    ({ id }) =>
      state.reviewed.includes(id) ||
      (id === 'journey' && state.featuredReview === 'found'),
  );
  const findings = assembledFindings(state);
  const report = personal && state.preflightRun ? preflightFindings : undefined;
  const measured =
    report?.filter(({ detection }) => detection === 'dom').length ?? 0;
  const unexpected =
    report?.filter(({ detection }) => detection === 'unexpected') ?? [];
  const rules = (report ?? findings).filter(
    ({ detection }) => detection === 'rule',
  ).length;
  const forecast = findings.filter(
    ({ detection }) => detection === 'dom',
  ).length;
  const accepted = findings.filter(
    ({ key, status }) =>
      status === 'accepted' &&
      (!report || report.some((finding) => finding.key === key)),
  );
  const unresolved = (report?.length ?? findings.length) > 0;
  const outcome = !state.preflightRun
    ? 'unchecked'
    : accepted.length > 0
      ? 'risky'
      : unresolved
        ? 'findings'
        : report
          ? 'clean'
          : 'restored';
  const status = copy[`${outcome}Title`];
  const scope = `${features.length} из ${FEATURES.length} функций`;
  const summary = `В релизе ${scope}. AI — ${counted(ai.length, taskForms)}, на ревью проверено ${reviewed.length}.`;
  const decision = !state.preflightRun
    ? copy.unchecked
    : accepted.length > 0
      ? `Вы решили выпустить продукт сейчас и приняли ${counted(accepted.length, riskForms)}. Их можно разобрать по одному.`
      : unresolved
        ? 'Вы выпустили продукт с замечаниями. Откройте состав релиза, чтобы увидеть оставшиеся риски.'
        : report
          ? 'Вы довели продукт до выпуска. Браузер проверил макет без замечаний, а по правилам модели рисков не осталось.'
          : 'Вы довели план до выпуска. По правилам модели замечаний не осталось.';
  const optionalCount = features.filter(({ mandatory }) => !mandatory).length;
  const workflowHref = buildHash('workflow', {}, query);
  const parallels = {
    1:
      optionalCount > 0
        ? unresolved
          ? `Вы добавили ${counted(optionalCount, featureForms)} сверх ядра. Сравнение покажет, как вы распределили часы и с какими рисками выпустили продукт.`
          : `Вы добавили ${counted(optionalCount, featureForms)} сверх ядра и довели расширенный план до выпуска без замечаний ${report ? 'в отчёте' : 'по модели'}.`
        : 'Как и в этом проекте, вы оставили в релизе только основные функции. Сравните, как два плана распределили освободившиеся часы.',
    2:
      ai.length > reviewed.length
        ? 'В вашем плане есть задачи AI без ревью. Независимая проверка помогает отловить ошибки в таких задачах.'
        : ai.length > 0
          ? 'Вы также предусмотрели проверку каждой задачи AI.'
          : 'Вы выбрали ручную сборку. При делегировании стоит выделять время на отдельное ревью.',
    3:
      executorFor(state, 'journey') === 'self'
        ? 'Вы собрали навигацию сами. В разборе кнопки «Назад» можно проследить, как независимый взгляд помог найти ошибку в реальном проекте.'
        : state.featuredReview === 'found'
          ? 'Вы выделили час на ревью навигации и устранили её риск в модели.'
          : state.fixedDefects.includes('journey')
            ? 'Вы делегировали навигацию и исправили её модельный дефект перед выпуском.'
            : 'Вы делегировали навигацию и оставили её риск без отдельного ревью. Он отражён в модельных рисках релиза.',
    5: report
      ? 'Вы тоже проверили макет в браузере перед выпуском.'
      : state.preflightRun
        ? 'В сохранённом прохождении отмечена выполненная проверка макета.'
        : 'В вашей неделе риски макета остались на уровне прогноза по плану.',
  };

  return (
    <article className={styles.finale}>
      <header
        className={
          personal ? `${styles.hero} ${styles.playedHero}` : styles.hero
        }
      >
        {personal && (
          <div className={styles.releaseLine}>
            <p className={styles.outcomeLabel} data-finale-outcome={outcome}>
              {status}
            </p>
            {showReleaseCue && <ReleaseCue />}
          </div>
        )}
        <div className={styles.heroText}>
          <h1 tabIndex={-1}>
            {personal ? copy.headlines[outcome] : copy.projectHeading}
          </h1>
          {personal ? (
            <>
              <p className={styles.outcome}>{decision}</p>
              <div className={styles.releaseFacts} data-finale-summary>
                <Provenance kind="model" />
                <dl className={styles.stats}>
                  <div>
                    <dt>Функций в релизе</dt>
                    <dd>
                      {features.length} из {FEATURES.length}
                    </dd>
                  </div>
                  <div>
                    <dt>Время по плану</dt>
                    <dd>{decisionCopy.hours(hoursUsed(state))}</dd>
                  </div>
                  <div>
                    <dt>Задач для AI</dt>
                    <dd>{ai.length}</dd>
                  </div>
                  <div>
                    <dt>Задач AI проверено</dt>
                    <dd>{reviewed.length}</dd>
                  </div>
                </dl>
                <ul
                  className={styles.checkSummary}
                  aria-label="Результаты перед выпуском"
                >
                  {report ? (
                    <li data-result="measured">
                      <Provenance kind="measured" />
                      <span>
                        Находок в макете: {measured + unexpected.length}.
                      </span>
                      {unexpected.length > 0 && (
                        <span>Из них вне прогноза: {unexpected.length}.</span>
                      )}
                    </li>
                  ) : (
                    <li data-result="forecast">
                      <Provenance kind="model" />
                      <span>Дефектов макета по прогнозу: {forecast}.</span>
                    </li>
                  )}
                  <li data-result="rules">
                    <Provenance kind="model" />
                    <span>Рисков по правилам модели: {rules}.</span>
                  </li>
                </ul>
                {state.preflightRun && !report && <p>{copy.restoredCheck}</p>}
              </div>
            </>
          ) : (
            <p className={styles.byline}>
              <strong>{AUTHOR.name}</strong> <span>{AUTHOR.role}</span>
            </p>
          )}
        </div>
        {personal && (
          <figure className={styles.heroProduct}>
            <div className={styles.heroFrame}>
              <DeviceFrame
                state={previewState(state, 'phone')}
                showSummary={false}
              />
              <span
                className={styles.heroSeal}
                data-live={showReleaseCue || undefined}
                aria-hidden="true"
              >
                {copy.sealed}
              </span>
            </div>
            <figcaption>{copy.heroProduct}</figcaption>
          </figure>
        )}
      </header>

      {personal && (
        <>
          <button
            type="button"
            className={`button button-secondary ${styles.toReasons}`}
            onClick={() => reasonHeading.current?.focus()}
          >
            Перейти к причинам работать со мной
          </button>
          <Recap state={state} preflightFindings={report} />
          <WeekComparison state={state} workflowHref={workflowHref} />
        </>
      )}

      <section
        className={styles.reasonsSection}
        aria-labelledby="finale-reasons"
      >
        <div className={styles.sectionHeading}>
          <h2 id="finale-reasons" tabIndex={-1} ref={reasonHeading}>
            {copy.reasons}
          </h2>
          <Provenance kind="real" />
        </div>
        <div className={styles.reasons}>
          {REASONS.map(({ chapter, text, proof, refs }) => (
            <article className={styles.reason} key={chapter}>
              <h3>{text}</h3>
              <p>{proof}</p>
              {personal && (
                <p className={styles.parallel}>{parallels[chapter]}</p>
              )}
              <details className={styles.sources}>
                <summary aria-label={`${copy.reasonSources} · ${text}`}>
                  {copy.reasonSources}
                </summary>
                <Refs ids={refs} />
                <ul>
                  {copy.reasonSourcesByChapter[chapter].map(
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
        <div className={styles.contactActions}>
          <h2 id="finale-contact">Связаться со мной</h2>
          <AuthorContacts />
        </div>
        <div className={styles.note}>
          {copy.closing.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p>{personal ? copy.thanksVisitor : copy.thanksRecruiter}</p>
          <p className={styles.signature}>— {AUTHOR.name}</p>
        </div>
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
              {unexpected.length > 0 && (
                <>
                  <h3>Дополнительные браузерные находки</h3>
                  <ul>
                    {unexpected.map(({ key, impact }) => (
                      <li key={key}>{impact}</li>
                    ))}
                  </ul>
                </>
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

      {!personal && (
        <details className={styles.fold}>
          <summary>
            <h2>{copy.compare}</h2>
          </summary>
          <WeekComparison state={state} workflowHref={workflowHref} />
        </details>
      )}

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
          <a href={workflowHref}>{copy.workflow}</a>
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
