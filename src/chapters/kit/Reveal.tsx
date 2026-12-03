import { forwardRef } from 'react';
import { Provenance } from '../../components/Provenance';
import { evidenceSourceUrl } from '../../content/evidence';
import styles from './kit.module.css';

export function Ref({ id }: { id: string }) {
  const file = id.startsWith('D-') ? 'DECISIONS.md' : 'AI_WORKLOG.md';
  const href = evidenceSourceUrl(file);
  return href ? (
    <a href={href} className={styles.ref} target="_blank" rel="noreferrer">
      {id}
    </a>
  ) : (
    <span className={styles.ref}>{id}</span>
  );
}

export function Refs({ ids }: { ids: readonly string[] }) {
  return (
    <span className={styles.refs}>
      Источник:{' '}
      {ids.map((id, i) => (
        <span key={id}>
          {i > 0 && ', '}
          <Ref id={id} />
        </span>
      ))}
    </span>
  );
}

export interface RevealProps {
  title: string;
  points: readonly { text: string; refs: readonly string[] }[];
  model?: { text: string; refs: readonly string[] };
  verdict: string;
  reason?: { n: number; text: string; draft?: boolean };
  chronology: string;
}

/** The author's real decision, stamped beside the visitor's. */
export const Reveal = forwardRef<HTMLHeadingElement, RevealProps>(
  function Reveal({ title, points, model, verdict, reason, chronology }, ref) {
    return (
      <article className={styles.reveal} aria-labelledby="reveal-title">
        <Provenance kind="real" label="РЕАЛЬНО · как решил я" />
        <h2 id="reveal-title" ref={ref} tabIndex={-1}>
          {title}
        </h2>
        <ul className={styles.points}>
          {points.map((p) => (
            <li key={p.text}>
              <p>{p.text}</p>
              <Refs ids={p.refs} />
            </li>
          ))}
        </ul>
        {model && (
          <p className={styles.model}>
            <Provenance kind="model" /> {model.text} <Refs ids={model.refs} />
          </p>
        )}
        <p className={styles.verdict}>{verdict}</p>
        {reason && (
          <div className={styles.reason} data-draft={reason.draft || undefined}>
            <p className={styles.mono}>
              Причина работать со мной № {reason.n}
              {reason.draft && ' · черновик, ждёт одобрения'}
            </p>
            <p className={styles.reasonText}>{reason.text}</p>
          </div>
        )}
        <p className={styles.chronology}>{chronology}</p>
      </article>
    );
  },
);
