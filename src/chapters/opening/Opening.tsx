import { useEffect, useRef, useState } from 'react';
import { AuthorContacts } from '../../components/AuthorContacts';
import type { FeatureId } from '../../engine/types';
import { Stage, blockOf, stagePreview } from '../kit';
import { OPENING } from '../story/opening.ru';
import styles from './opening.module.css';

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
}: {
  onStart: () => void;
  onRecruiter: () => void;
  returning: boolean;
}) {
  const [count, setCount] = useState(() => (reducedMotion() ? DEMO.length : 0));
  const [run, setRun] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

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
  const last = shown.at(-1);

  return (
    <section className={styles.opening} aria-labelledby="opening-title">
      <div className={styles.text}>
        <p className={styles.mono}>{OPENING.byline}</p>
        <p className={styles.context}>{OPENING.context}</p>
        <h1
          id="opening-title"
          ref={heading}
          className={styles.coldOpen}
          tabIndex={-1}
        >
          {OPENING.lines.map((line, i) => (
            <span key={line} className={styles.coldLine} data-line={i}>
              {line}{' '}
            </span>
          ))}
        </h1>
        <p className={styles.lead}>{OPENING.lead}</p>
        <div className={styles.actions}>
          <button type="button" className="button" onClick={onStart}>
            {returning ? OPENING.resume : OPENING.start}
          </button>
          <button
            type="button"
            className="button button-secondary"
            onClick={onRecruiter}
          >
            {OPENING.recruiter}
          </button>
        </div>
        <dl className={styles.facts}>
          <div>
            <dt className={styles.mono}>Ваша роль</dt>
            <dd>{OPENING.role}</dd>
          </div>
          <div>
            <dt className={styles.mono}>Часы</dt>
            <dd>{OPENING.hours}</dd>
          </div>
        </dl>
        <ol className={styles.chapters} aria-label="Пять глав">
          {OPENING.chapters.map((c) => (
            <li key={c.n}>
              <span className={styles.chapterN} aria-hidden="true">
                {String(c.n).padStart(2, '0')}
              </span>
              <strong>{c.title}</strong>
              <span>{c.question}</span>
            </li>
          ))}
        </ol>
        <p className={styles.discover}>{OPENING.discover}</p>
        <AuthorContacts variant="compact" />
      </div>
      <figure className={styles.demo}>
        <Stage
          preview={stagePreview(shown, 'phone')}
          fresh={last ? blockOf(last) : null}
          label="Демонстрация: страница собирается сама"
          caption="Ваш продукт"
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
