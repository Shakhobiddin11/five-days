import { useEffect, useState } from 'react';
import { AuthorContacts } from '../components/AuthorContacts';
import type { FeatureId } from '../engine/types';
import { OPENING } from './story.ru';
import { Stage } from './Stage';
import styles from './p73.module.css';

// The demo builds the real product in the order a visitor will meet it.
const DEMO: readonly FeatureId[] = [
  'core',
  'journey',
  'workflow',
  'stack',
  'comparison',
  'share',
];
const STEP_MS = 800;

const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Opening({
  onStart,
  onRecruiter,
  returning,
  resumeLabel = OPENING.resume,
}: {
  onStart: () => void;
  onRecruiter: () => void;
  returning: boolean;
  resumeLabel?: string;
}) {
  const [count, setCount] = useState(() => (reducedMotion() ? DEMO.length : 0));
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (reducedMotion()) return;
    let n = 0;
    const timer = window.setInterval(() => {
      n += 1;
      setCount(n);
      if (n >= DEMO.length) window.clearInterval(timer);
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [run]);

  const shown = DEMO.slice(0, count);

  return (
    <section className={styles.opening} aria-labelledby="p73-opening-title">
      <div className={styles.openingText}>
        <p className={styles.mono}>{OPENING.byline}</p>
        <p className={styles.context}>{OPENING.context}</p>
        <h1 id="p73-opening-title" className={styles.coldOpen} tabIndex={-1}>
          {OPENING.lines.map((line, i) => (
            <span key={line} className={styles.coldLine} data-line={i}>
              {line}{' '}
            </span>
          ))}
        </h1>
        <p className={styles.lead}>{OPENING.lead}</p>
        <div className={styles.actions}>
          <button type="button" className="button" onClick={onStart}>
            {returning ? resumeLabel : OPENING.start}
          </button>
          <button
            type="button"
            className="button button-secondary"
            onClick={onRecruiter}
          >
            {OPENING.recruiter}
          </button>
        </div>
        <ol className={styles.how}>
          {OPENING.how.map((step) => (
            <li key={step.n}>
              <span className={styles.howN} aria-hidden="true">
                {step.n}
              </span>
              <strong>{step.title}</strong>
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
        <AuthorContacts variant="compact" />
        <p className={styles.honesty}>{OPENING.honesty}</p>
      </div>
      <figure className={styles.demo}>
        <Stage
          features={shown}
          fresh={shown.at(-1) ?? null}
          device="phone"
          label="Демонстрация: страница собирается сама"
        />
        <figcaption className={styles.demoCaption}>
          <span>{OPENING.demoCaption}</span>
          {count >= DEMO.length && !reducedMotion() && (
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => {
                setCount(0);
                setRun((r) => r + 1);
              }}
            >
              {OPENING.replay}
            </button>
          )}
        </figcaption>
      </figure>
    </section>
  );
}
