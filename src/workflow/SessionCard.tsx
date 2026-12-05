import type { ReactNode } from 'react';
import { LINKS } from '../content/links';
import type { PublicSession } from '../evidence/public';
import {
  ACTOR_LABEL,
  formatMinutes,
  NO_DATA,
  PHASE_LABEL,
  WF,
} from './copy.ru';
import {
  displayExtension,
  displayModel,
  evidenceBasis,
  sessionTitle,
  textLang,
} from './display';
import { Rich, resolveHref } from './Inline';
import styles from './Workflow.module.css';

const COMMIT = /^[0-9a-f]{7,40}$/;

/** A recorded text, verbatim, marked with the language it was written in. */
function Recorded({ text }: { text: string }) {
  return (
    <span lang={textLang(text)}>
      <Rich text={text} />
    </span>
  );
}

function List({ items }: { items: readonly string[] }) {
  return (
    <ul className={styles.plain}>
      {items.map((item, index) => (
        <li key={index} lang={textLang(item)}>
          <Rich text={item} />
        </li>
      ))}
    </ul>
  );
}

export function SessionCard({ session }: { session: PublicSession }) {
  const s = session;
  const promptHref =
    s.promptFileExists && s.promptFile ? resolveHref(s.promptFile) : null;
  // A field the tool did not report is unknown, never zero.
  const tokens =
    s.tokens?.source === 'tool-reported'
      ? (
          [
            [WF.tokenInput, s.tokens.input],
            [WF.tokenOutput, s.tokens.output],
            [WF.tokenTotal, s.tokens.total],
          ] as const
        )
          .map(([name, value]) => `${name} ${value ?? NO_DATA}`)
          .join(' · ')
      : NO_DATA;
  const title = sessionTitle(s);
  const basis = evidenceBasis(s);
  const rows: [string, ReactNode][] = [
    ...(basis.retrospective
      ? [[WF.field.basis, WF.basis(basis.quotes)] as [string, ReactNode]]
      : []),
    ...(title !== s.task
      ? [
          [WF.field.taskOriginal, <Recorded text={s.task} />] as [
            string,
            ReactNode,
          ],
        ]
      : []),
    [WF.field.context, s.context ? <Recorded text={s.context} /> : NO_DATA],
    ...(s.prompt || !promptHref
      ? [
          [
            WF.field.prompt,
            s.prompt ? <Recorded text={s.prompt} /> : WF.promptMissing,
          ] as [string, ReactNode],
        ]
      : []),
    ...(promptHref
      ? [
          [
            WF.field.promptFile,
            <a
              className={styles.linkTarget}
              href={promptHref}
              target="_blank"
              rel="noreferrer"
            >
              {s.promptFile}
            </a>,
          ] as [string, ReactNode],
        ]
      : []),
    [WF.field.outcome, <Recorded text={s.outcome} />],
    [WF.field.aiErrors, s.aiErrors.length ? <List items={s.aiErrors} /> : '—'],
    [
      WF.field.myChanges,
      s.myChanges.length ? <List items={s.myChanges} /> : NO_DATA,
    ],
    [
      WF.field.verification,
      s.verification.length ? <List items={s.verification} /> : NO_DATA,
    ],
    [
      WF.field.extensions,
      s.extensions.length
        ? Array.from(new Set(s.extensions.map(displayExtension))).join(', ')
        : '—',
    ],
    [
      WF.field.duration,
      typeof s.durationMin === 'number'
        ? formatMinutes(s.durationMin) +
          (s.estimated ? ` (${WF.estimatedMark})` : '')
        : NO_DATA,
    ],
    [WF.field.tokens, tokens],
    ...(s.commits.length
      ? [
          [
            WF.field.commits,
            <span className={styles.commits}>
              {s.commits.map((sha) =>
                COMMIT.test(sha) ? (
                  <a
                    key={sha}
                    href={`${LINKS.github}/commit/${sha}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <code>{sha.slice(0, 7)}</code>
                  </a>
                ) : (
                  <code key={sha}>{sha}</code>
                ),
              )}
            </span>,
          ] as [string, ReactNode],
        ]
      : []),
  ];

  return (
    <details className={styles.card}>
      <summary className={styles.cardSummary}>
        <span className={styles.cardMeta}>
          <span>{s.date}</span>
          <span>{s.id}</span>
          <span className={styles.actor}>{ACTOR_LABEL[s.actor]}</span>
          <span>{PHASE_LABEL[s.phase]}</span>
          {s.model ? <span>{displayModel(s.model)}</span> : null}
          {basis.retrospective ? (
            <span className={styles.retroTag} data-basis="retrospective">
              {WF.retroTag}
            </span>
          ) : null}
        </span>
        <span className={styles.cardTask}>{title}</span>
      </summary>
      <dl className={styles.fields}>
        {rows.map(([label, value]) => (
          <div key={label} className={styles.field}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
