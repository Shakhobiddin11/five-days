import { evidenceSourceUrl } from '../content/evidence';
import { LINKS } from '../content/links';
import { hoursBreakdown } from '../engine/selectors';
import type { RunState } from '../engine/types';
import {
  compareDecisions,
  comparisonEvidence,
  recordedWeek,
  type ComparisonEvidence,
} from './comparisonData';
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
    title: 'Фокус уходил из меню',
    note: 'Codex рассчитывал на поведение нативного диалога. Два браузерных теста заставили явно замкнуть переход по Tab внутри меню.',
    source: journalSnapshot + '#L215-L217',
  },
  {
    session: 's-2026-12-02-08',
    title: 'Кнопка «Назад» зацикливала релиз',
    note: 'Claude Code нашёл петлю при возврате. Codex воспроизвёл её в Chromium и исправил историю переходов.',
    source: journalSnapshot + '#L253-L271',
  },
  {
    session: 's-2026-12-02-15',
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
}: {
  state: RunState;
  evidence?: ComparisonEvidence;
}) {
  const visitor = hoursBreakdown(state);
  const actual = recordedWeek(evidence.sessions);
  const visitorTotal = total(visitor);
  const actualTotal = total(actual.minutes);
  const scale = Math.max(visitorTotal * 60, actualTotal);
  const decisions = compareDecisions(state, evidence);
  const myWeek = state.mode === 'myWeek';

  return (
    <section className={styles.section} aria-labelledby="week-comparison-title">
      <h2 id="week-comparison-title">Твоя неделя / Моя неделя</h2>
      <p className={styles.intro}>
        {myWeek
          ? 'Модельные часы показывают выбор в симуляции. Записанное время берётся из журнала.'
          : 'У тебя — модельные часы, у меня — записанное время.'}
      </p>
      <div className={styles.times}>
        <div className={styles.timeRow} data-week="model">
          <h3>{myWeek ? 'Моя неделя в модели' : 'Твоя неделя'}</h3>
          <div className={styles.timeContent}>
            <div className={styles.amount}>
              <strong>{displayHours(visitorTotal)}</strong>
              <span className={styles.model}>Модель</span>
            </div>
            <HoursBar
              values={visitor}
              axis={scale / 60}
              format={displayHours}
            />
          </div>
        </div>
        <div className={styles.timeRow} data-week="recorded">
          <h3>Моя неделя</h3>
          <div className={styles.timeContent}>
            {actual.recorded > 0 ? (
              <>
                <div className={styles.amount}>
                  <strong>{displayMinutes(actualTotal)}</strong>
                  <span className={styles.real}>Реально</span>
                </div>
                <HoursBar
                  values={actual.minutes}
                  axis={scale}
                  format={displayMinutes}
                />
                <p className={styles.meta}>
                  Время сгруппировано по этапам журнала.
                </p>
              </>
            ) : (
              <p className={styles.empty}>
                Нет доступных записей о длительности.
              </p>
            )}
            {evidence.sessions.length > 0 && (
              <p className={styles.meta}>
                Записей без длительности: {actual.missing}.
                {actual.estimated > 0 &&
                  ` Оценки исключены: ${actual.estimated}.`}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className={styles.subsection}>
        <h3>Решения об объёме</h3>
        <p className={styles.decisionKey}>
          Выбор в модели и подтверждённые решения из журнала.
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
                  <b>{myWeek ? 'Модель' : 'Ты'}:</b>{' '}
                  {visitorKept ? 'оставил' : 'вырезал'}
                  {' · '}
                  <b>Я:</b>{' '}
                  {real ? (real.kept ? 'оставил' : 'вырезал') : 'нет записи'}
                  {real && ` — ${real.reason}`}
                </p>
                {real && (
                  <div className={styles.decisionSource}>
                    <span className={styles.real}>Реально</span>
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
      </div>

      <div className={styles.subsection}>
        <h3>Мои ошибки за неделю</h3>
        <div className={styles.receipts}>
          {documentedMistakes.map(({ session, title, note, source }) => (
            <article key={session} className={styles.receipt}>
              <p className={styles.meta}>{session} · Codex</p>
              <h4>{title}</h4>
              <p>{note}</p>
              <footer>
                <span className={styles.real}>Реально</span>
                <a className={styles.source} href={source}>
                  Запись в журнале
                </a>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
