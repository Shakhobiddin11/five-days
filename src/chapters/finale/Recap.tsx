import { Provenance } from '../../components/Provenance';
import type { RunState } from '../../engine/types';
import type { PreflightFinding } from '../../qa/runPreflight';
import { Refs } from '../kit';
import { RECAP, recapRows } from '../story/finale.ru';
import styles from './finale.module.css';

export function Recap({
  state,
  preflightFindings,
}: {
  state: RunState;
  preflightFindings?: readonly PreflightFinding[];
}) {
  return (
    <section className={styles.recap} aria-labelledby="recap-title">
      <h2 id="recap-title" className={styles.title}>
        {RECAP.title}
      </h2>
      <p className={styles.lead}>{RECAP.lead}</p>
      <ol className={styles.proofs}>
        {recapRows(state, preflightFindings).map((proof) => (
          <li
            key={proof.n}
            className={styles.proof}
            data-chapter-proof={proof.n}
          >
            <h3>{proof.title}</h3>
            <dl>
              <div>
                <dt>{RECAP.yours}</dt>
                <dd>{proof.yours}</dd>
              </div>
              <div>
                <dt>
                  <Provenance kind="real" label={RECAP.mine} />
                </dt>
                <dd>{proof.mine}</dd>
              </div>
            </dl>
            <Refs ids={proof.refs} />
          </li>
        ))}
      </ol>
    </section>
  );
}
