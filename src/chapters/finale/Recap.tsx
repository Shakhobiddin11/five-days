import { BUDGET_HOURS, FEATURE_BY_ID } from '../../content/scenario.ru';
import { executorFor, hoursBreakdown } from '../../engine/selectors';
import type { RunState } from '../../engine/types';
import { HourRuler, Refs, type Segment } from '../kit';
import { REASONS, RECAP } from '../story/finale.ru';
import styles from './finale.module.css';

/** The model week the owner approved (D-045): 8 build, 3.5 review, 14 quality. */
const MY_WEEK: Segment[] = [
  { id: 'build', hours: 8, tone: 'ai', label: 'Сборка' },
  { id: 'review', hours: 3.5, tone: 'review', label: 'Проверка' },
  { id: 'quality', hours: 14, tone: 'quality', label: 'Качество' },
];

export function Recap({ state }: { state: RunState }) {
  const { build, review, layers, fixes } = hoursBreakdown(state);
  const ideas = state.kept.filter((id) => !FEATURE_BY_ID[id].mandatory).length;
  const ai = state.kept.filter((id) => executorFor(state, id) === 'ai').length;
  const buildAi = state.kept
    .filter((id) => executorFor(state, id) === 'ai')
    .reduce((h, id) => h + FEATURE_BY_ID[id].hours.ai, 0);
  const yourWeek = (
    [
      { id: 'self', hours: build - buildAi, tone: 'self', label: 'Сборка сам' },
      { id: 'ai', hours: buildAi, tone: 'ai', label: 'Сборка с AI' },
      {
        id: 'review',
        hours: review + fixes,
        tone: 'review',
        label: 'Проверка',
      },
      { id: 'quality', hours: layers, tone: 'quality', label: 'Качество' },
    ] satisfies Segment[]
  ).filter((s) => s.hours > 0);
  const used = build + review + layers + fixes;
  const c = RECAP.chapters;
  const rows = [
    { n: 1, ...c[1], yours: c[1].yours(ideas) },
    { n: 2, ...c[2], yours: c[2].yours(ai, state.kept.length) },
    { n: 3, ...c[3], yours: c[3].yours(state.featuredReview === 'found') },
    { n: 4, ...c[4], yours: c[4].yours(state.layers.length) },
    { n: 5, ...c[5], yours: c[5].yours(state.accepted.length) },
  ];

  return (
    <section className={styles.recap} aria-labelledby="recap-title">
      <h2 id="recap-title" className={styles.title}>
        {RECAP.title}
      </h2>
      <p className={styles.lead}>{RECAP.lead}</p>
      <ol className={styles.proofs}>
        {rows.map((r) => (
          <li key={r.n} className={styles.proof} data-same={r.yours === r.mine}>
            <span className={styles.n} aria-hidden="true">
              {String(r.n).padStart(2, '0')}
            </span>
            <h3>{r.title}</h3>
            <dl>
              <div>
                <dt>{RECAP.yours}</dt>
                <dd>{r.yours}</dd>
              </div>
              <div>
                <dt>{RECAP.mine}</dt>
                <dd>{r.mine}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>

      <h3 className={styles.sub}>{RECAP.weeks}</h3>
      <p className={styles.note}>{RECAP.weeksNote}</p>
      <HourRuler
        segments={yourWeek}
        budget={BUDGET_HOURS}
        label={RECAP.yourWeek}
        status={`${String(used).replace('.', ',')} ч`}
      />
      <HourRuler
        segments={MY_WEEK}
        budget={BUDGET_HOURS}
        label={RECAP.myWeek}
        status="25,5 ч"
      />
      <Refs ids={RECAP.myWeekRefs} />

      <h3 className={styles.sub}>{RECAP.reasonsTitle}</h3>
      <ol className={styles.reasons}>
        {REASONS.map((r) => (
          <li
            key={r.n}
            className={styles.reason}
            data-draft={!r.approved || undefined}
          >
            <p className={styles.reasonText}>{r.text}</p>
            {!r.approved && <p className={styles.draft}>{RECAP.draft}</p>}
            <p className={styles.reasonProof}>{r.proof}</p>
            <Refs ids={r.refs} />
          </li>
        ))}
      </ol>
    </section>
  );
}
