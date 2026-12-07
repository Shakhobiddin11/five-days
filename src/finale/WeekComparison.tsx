import { Provenance } from '../components/Provenance';
import { evidenceSourceUrl } from '../content/evidence';
import { LINKS } from '../content/links';
import { MY_WEEK } from '../engine/presets';
import { hoursBreakdown, hoursUsed } from '../engine/selectors';
import type { RunState } from '../engine/types';
import {
  compareDecisions,
  comparisonEvidence,
  recordedWeek,
  type ComparisonEvidence,
} from './comparisonData';
import { realScopeDecisionCopy } from './finaleCopy.ru';
import styles from './WeekComparison.module.css';

const categories = [
  ['build', 'Сборка'],
  ['review', 'Ревью'],
  ['layers', 'Качество'],
  ['fixes', 'Исправления'],
] as const;

const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
const displayHours = (hours: number) => number.format(hours) + '\u00a0ч';
const displayMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return number.format(rest) + '\u00a0мин';
  return (
    displayHours(hours) +
    (rest > 0 ? '\u00a0' + number.format(rest) + '\u00a0мин' : '')
  );
};
const total = (values: Record<string, number>) =>
  Object.values(values).reduce((sum, value) => sum + value, 0);

const journalSnapshot =
  LINKS.github + '/blob/79d477b97de72eb37aa189c96fad863af2206e16/AI_WORKLOG.md';

const documentedMistakes = [
  {
    session: 's-2026-12-02-06',
    attribution: 'Codex · реализация и исправление',
    title: 'Фокус уходил из меню',
    note: 'Codex рассчитывал на поведение нативного диалога. Два браузерных теста заставили явно замкнуть переход по Tab внутри меню.',
    source: journalSnapshot + '#L215-L217',
  },
  {
    session: 's-2026-12-02-08',
    attribution: 'Claude Code · ревью / Codex · исправление',
    title: 'Кнопка «Назад» зацикливала релиз',
    note: 'Claude Code нашёл петлю при возврате. Codex воспроизвёл её в Chromium и исправил историю переходов.',
    source: journalSnapshot + '#L253-L271',
  },
  {
    session: 's-2026-12-02-15',
    attribution: 'Codex · исправление',
    title: 'Два переполнения сливались в одно',
    note: 'При проверке телефона один дефект перекрывал другой. Разнесли два источника в превью, чтобы каждый измерялся отдельно.',
    source: journalSnapshot + '#L415-L433',
  },
] as const;

function HoursBar({
  values,
  axis,
  format,
}: {
  values: ReturnType<typeof hoursBreakdown>;
  axis: number;
  format: (value: number) => string;
}) {
  return (
    <>
      <div className={styles.bar} aria-hidden="true">
        {categories.map(([id]) => (
          <span
            key={id}
            className={styles[id]}
            style={{ width: (axis > 0 ? (values[id] / axis) * 100 : 0) + '%' }}
          />
        ))}
      </div>
      <dl className={styles.legend}>
        {categories.map(([id, label]) => (
          <div key={id}>
            <dt>
              <span className={styles[id]} aria-hidden="true" />
              {label}
            </dt>
            <dd>{format(values[id])}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function WeekComparison({
  state,
  evidence = comparisonEvidence,
  workflowHref = '#/workflow',
}: {
  state: RunState;
  evidence?: ComparisonEvidence;
  workflowHref?: string;
}) {
  const myWeek = state.mode === 'myWeek';
  const candidate = hoursBreakdown(MY_WEEK);
  const candidateTotal = hoursUsed(MY_WEEK);
  const visitor = hoursBreakdown(state);
  const visitorTotal = hoursUsed(state);
  const actual = recordedWeek(evidence.sessions);
  const actualTotal = total(actual.minutes);
  const scale = myWeek
    ? candidateTotal
    : Math.max(visitorTotal, candidateTotal);
  const decisions = compareDecisions(state, evidence);
  const difference = visitorTotal - candidateTotal;
  const decisionHref = evidenceSourceUrl(
    'DECISIONS.md#L461-L467',
    '2e0f954a6a08f234e4f72b8baf8305b6d4b49258',
  );

  return (
    <section className={styles.section} aria-labelledby="week-comparison-title">
      <h2 id="week-comparison-title">
        {myWeek
          ? 'Моя неделя в модели и в журнале'
          : 'Ваша неделя / Моя неделя'}
      </h2>
      <p className={styles.intro}>
        {myWeek
          ? 'Мои решения из журнала пересчитаны по правилам симуляции.'
          : 'Оба плана рассчитаны по одним правилам. Посмотрите, сколько часов ушло на сборку, ревью и качество.'}
      </p>
      <div className={styles.times} data-two-weeks={!myWeek || undefined}>
        {!myWeek && (
          <div className={styles.timeRow} data-week="model">
            <h3>Ваша неделя</h3>
            <div className={styles.amount}>
              <strong>{displayHours(visitorTotal)}</strong>
              <Provenance kind="model" />
            </div>
            <HoursBar values={visitor} axis={scale} format={displayHours} />
          </div>
        )}
        <div
          className={styles.timeRow}
          data-week={myWeek ? 'model' : 'my-week'}
        >
          <h3>Моя неделя</h3>
          <div className={styles.amount}>
            <strong>{displayHours(candidateTotal)}</strong>
            <Provenance kind="model" />
          </div>
          <HoursBar values={candidate} axis={scale} format={displayHours} />
        </div>
      </div>
      <div className={styles.modelFoot}>
        {!myWeek && (
          <p>
            {difference === 0
              ? 'У двух планов одинаковый итог по часам.'
              : `В вашем плане на ${displayHours(Math.abs(difference))} ${difference < 0 ? 'меньше' : 'больше'}, чем в моей неделе.`}
          </p>
        )}
        {decisionHref && (
          <a className={styles.source} href={decisionHref}>
            D-045 · Как рассчитана моя неделя
          </a>
        )}
      </div>
      <div className={styles.recorded} data-week="recorded">
        <h3>Фактическое время разработки</h3>
        <div className={styles.timeContent}>
          {actual.recorded > 0 ? (
            <>
              <div className={styles.amount}>
                <strong>{displayMinutes(actualTotal)}</strong>
                <Provenance kind="real" />
              </div>
              <HoursBar
                values={actual.minutes}
                axis={actualTotal}
                format={displayMinutes}
              />
              <p className={styles.meta}>
                Время сгруппировано по этапам журнала.
              </p>
            </>
          ) : (
            <p className={styles.empty}>
              Нет доступных записей о длительности. Этапы и источники собраны в{' '}
              <a className={styles.source} href={workflowHref}>
                AI Workflow
              </a>
              .
            </p>
          )}
          {actual.recorded > 0 && evidence.sessions.length > 0 && (
            <p className={styles.meta}>
              Записей без длительности: {actual.missing}.
              {actual.estimated > 0 &&
                ` Оценки исключены: ${actual.estimated}.`}
            </p>
          )}
        </div>
      </div>

      <details className={styles.archive} open={myWeek}>
        <summary>Решения об объёме и ошибки из журнала</summary>
        {actual.recorded === 0 && evidence.sessions.length > 0 && (
          <p className={styles.meta}>
            Записей без длительности: {actual.missing}.
            {actual.estimated > 0 && ` Оценки исключены: ${actual.estimated}.`}
          </p>
        )}
        <section
          className={styles.subsection}
          aria-labelledby="scope-comparison-title"
        >
          <h3 id="scope-comparison-title">Что вошло в релиз</h3>
          <p className={styles.decisionKey}>
            Шесть дополнительных функций из модели сопоставлены с решениями по
            реальному проекту.
          </p>
          <ul className={styles.decisions}>
            {decisions.map(({ id, title, visitorKept, real, differs }) => (
              <li
                key={id}
                className={styles.decision}
                data-differs={differs || undefined}
              >
                <strong>{title}</strong>
                <div>
                  <p>
                    <b>
                      {myWeek ? 'Модель моей недели' : 'Ваш выбор в модели'}:
                    </b>{' '}
                    {visitorKept ? 'включено' : 'исключено'}
                  </p>
                  <p>
                    <b>Реальный проект:</b>{' '}
                    {real
                      ? (realScopeDecisionCopy[real.id] ??
                        (real.kept ? 'Вошло в релиз.' : 'Вне объёма релиза.'))
                      : 'Нет записи о решении.'}
                  </p>
                  {real && (
                    <div className={styles.decisionSource}>
                      <Provenance kind="real" />
                      <a
                        className={styles.source}
                        href={
                          evidenceSourceUrl(
                            'DECISIONS.md#:~:text=' +
                              encodeURIComponent('id: ' + real.id),
                            evidence.sourceRef ?? null,
                          ) ?? undefined
                        }
                      >
                        {real.id} · решение
                      </a>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section
          className={styles.subsection}
          aria-labelledby="week-mistakes-title"
        >
          <h3 id="week-mistakes-title">Ошибки, которые нашли и исправили</h3>
          <div className={styles.receipts}>
            {documentedMistakes.map(
              ({ session, attribution, title, note, source }) => (
                <article key={session} className={styles.receipt}>
                  <p className={styles.meta}>
                    {session} · {attribution}
                  </p>
                  <h4>{title}</h4>
                  <p>{note}</p>
                  <footer>
                    <Provenance kind="real" />
                    <a className={styles.source} href={source}>
                      Запись в журнале
                    </a>
                  </footer>
                </article>
              ),
            )}
          </div>
        </section>
      </details>
    </section>
  );
}
