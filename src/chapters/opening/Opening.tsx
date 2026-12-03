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
// Slow enough to follow each block land (≈4 s in all); skippable.
const STEP_MS = 700;
const FIRST_BLOCK = 1;
const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let seenOpening = false;

export function Opening({
  onStart,
  onRecruiter,
  returning,
}: {
  onStart: () => void;
  onRecruiter: () => void;
  returning: boolean;
}) {
  const [animate] = useState(() => !returning && !seenOpening);
  const [count, setCount] = useState(() =>
    animate && !reducedMotion() ? FIRST_BLOCK : DEMO.length,
  );
  const [motionReduced, setMotionReduced] = useState(reducedMotion);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    seenOpening = true;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    function syncMotion() {
      setMotionReduced(preference.matches);
      if (preference.matches) setCount(DEMO.length);
    }
    preference.addEventListener('change', syncMotion);
    return () => preference.removeEventListener('change', syncMotion);
  }, []);

  const assembling = count < DEMO.length && !motionReduced;
  useEffect(() => {
    if (!assembling) return;
    const timer = window.setInterval(() => {
      setCount((n) => Math.min(n + 1, DEMO.length));
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [assembling]);

  const shown = DEMO.slice(0, count);
  const last = shown.at(-1);

  return (
    <section
      className={styles.opening}
      aria-labelledby="opening-title"
      data-animate={animate || undefined}
    >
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
            <span
              key={line}
              className={styles.coldLine}
              data-line={i}
              data-animate={animate || undefined}
            >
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
      </div>
      <figure className={styles.demo}>
        <Stage
          preview={stagePreview(shown, 'phone')}
          fresh={assembling && last ? blockOf(last) : null}
          label="Демонстрация: страница собирается сама"
          caption="Ваш продукт"
        />
        <figcaption className={styles.demoCaption}>
          <span>{OPENING.demoCaption}</span>
          {!motionReduced && (
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => setCount(assembling ? DEMO.length : FIRST_BLOCK)}
            >
              {assembling ? OPENING.completeDemo : OPENING.replay}
            </button>
          )}
        </figcaption>
      </figure>
      <div className={styles.guide}>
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
    </section>
  );
}
