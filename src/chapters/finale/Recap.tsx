import { useEffect, useRef, useState } from 'react';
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
  const section = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const node = section.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setRevealed(true);
      },
      { rootMargin: '0px 0px -32px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={section}
      className={styles.recap}
      aria-labelledby="recap-title"
      data-recap-revealed={revealed || undefined}
    >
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
            <h3>
              <span className={styles.editionNumber} aria-hidden="true">
                {String(proof.n).padStart(2, '0')}
              </span>
              {proof.title}
            </h3>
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
