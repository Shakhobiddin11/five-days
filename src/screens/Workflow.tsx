import type { ReactNode } from 'react';
import { Provenance } from '../components/Provenance';
import { COPY } from '../content/copy.ru';
import { EVIDENCE, evidenceSourceUrl } from '../content/evidence';
import { LINKS } from '../content/links';
import type { PublicEvidence, PublicSession } from '../evidence/public';
import type { NarrativeBlock } from '../evidence/narrative';
import {
  ACTOR_LABEL,
  ANCHORS,
  type AnchorId,
  formatMinutes,
  NO_DATA,
  PHASE_LABEL,
  WF,
} from '../workflow/copy.ru';
import { Inline, Rich, Sources } from '../workflow/Inline';
import {
  actorRows,
  EMPTY_EVIDENCE,
  type Entry,
  entries,
  extensionUsage,
  receiptSessions,
} from '../workflow/select';
import {
  displayExtension,
  displayModel,
  EXTENSION_RU,
  ownerEntry,
  planCell,
  sessionTitle,
  textLang,
  uniqueModels,
} from '../workflow/display';
import { Overview } from '../workflow/Overview';
import { DUTIES, OVERVIEW } from '../workflow/overview.ru';
import { SessionCard } from '../workflow/SessionCard';
import { Timeline } from '../workflow/Timeline';
import type { WorklogPhase } from '../evidence/types';
import screens from './Screens.module.css';
import styles from '../workflow/Workflow.module.css';

const label = (id: AnchorId) => ANCHORS.find((a) => a.id === id)!.label;

/** Hash routing owns `location.hash`, so contents jump by scrolling instead. */
function jump(id: AnchorId) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduce = window.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  target.scrollIntoView?.({
    behavior: reduce ? 'auto' : 'smooth',
    block: 'start',
  });
  target.focus({ preventScroll: true });
}

function Section({
  id,
  index,
  children,
}: {
  id: AnchorId;
  index: number;
  children: ReactNode;
}) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 id={id} tabIndex={-1} className={styles.h2}>
        <span className={styles.num}>{String(index).padStart(2, '0')}</span>
        {label(id)}
      </h2>
      {children}
    </section>
  );
}

function Narrative({ block }: { block: NarrativeBlock | undefined }) {
  if (!block) return null;
  return (
    <>
      {block.paragraphs.map((text, i) => (
        <p key={i} className={styles.prose}>
          <Rich text={text} />
        </p>
      ))}
      {block.items.length ? (
        <ul className={styles.bullets}>
          {block.items.map((text, i) => (
            <li key={i}>
              <Rich text={text} />
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

function EntryList({
  items,
  translate,
  meta = (session) => `${session.id} · ${ACTOR_LABEL[session.actor]}`,
}: {
  items: readonly Entry[];
  /** Russian summary for an entry; the original stays beside it. */
  translate?: (entry: Entry, index: number) => string | undefined;
  /** Who and where, above each entry. */
  meta?: (session: PublicSession) => string;
}) {
  if (!items.length) return <p className={styles.muted}>{WF.noneRecorded}</p>;
  return (
    <ul className={styles.entries}>
      {items.map((entry, i) => {
        const { session, text } = entry;
        const ru = translate?.(entry, i);
        return (
          <li key={i}>
            <span className={styles.entryMeta}>{meta(session)}</span>
            {ru ? <span>{ru}</span> : null}
            <span
              className={ru ? styles.original : undefined}
              lang={textLang(text)}
            >
              {ru ? (
                <span className={styles.originalLabel}>{WF.original} </span>
              ) : null}
              <Rich text={text} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function Fold({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className={styles.fold}>
      <summary>{summary}</summary>
      {children}
    </details>
  );
}

const COMMIT = /^[0-9a-f]{7,40}$/;

/** SPEC §15 Receipt: mono header, body, footer with the РЕАЛЬНО stamp. */
function Receipt({ session }: { session: PublicSession }) {
  const minutes = session.durationMin;
  const time =
    typeof minutes === 'number'
      ? formatMinutes(minutes) +
        (session.estimated ? ` (${WF.estimatedMark})` : '')
      : WF.receiptNoTime;
  const commit = session.commits.find((sha) => COMMIT.test(sha));
  const promptFile = session.promptFileExists ? session.promptFile : undefined;
  return (
    <article className={styles.receipt}>
      <p className={styles.receiptMeta}>
        {WF.receiptSession} {session.id} · {ACTOR_LABEL[session.actor]} · {time}
      </p>
      <p className={styles.receiptTask}>{sessionTitle(session)}</p>
      {sessionTitle(session) !== session.task ? (
        <p className={styles.receiptLine}>
          <span>{WF.field.taskOriginal}</span>
          <span lang={textLang(session.task)}>{session.task}</span>
        </p>
      ) : null}
      {session.context ? (
        <p className={styles.receiptLine}>
          <span>{WF.field.context}</span>
          <span lang={textLang(session.context)}>
            <Rich text={session.context} />
          </span>
        </p>
      ) : null}
      {session.prompt || !promptFile ? (
        <p className={styles.receiptLine}>
          <span>{WF.field.prompt}</span>
          {session.prompt ? (
            <span lang={textLang(session.prompt)}>
              <Rich text={session.prompt} />
            </span>
          ) : (
            WF.promptMissing
          )}
        </p>
      ) : null}
      {promptFile ? (
        <p className={styles.receiptLine}>
          <span>{WF.field.promptFile}</span>
          <Sources text={`[${promptFile}](${promptFile})`} />
        </p>
      ) : null}
      <p className={styles.receiptLine}>
        <span>{WF.field.outcome}</span>
        <span lang={textLang(session.outcome)}>
          <Rich text={session.outcome} />
        </span>
      </p>
      <footer className={styles.receiptFooter}>
        <Provenance kind="real" />
        {commit && LINKS.github ? (
          <a
            className={styles.linkTarget}
            href={`${LINKS.github}/commit/${commit}`}
            target="_blank"
            rel="noreferrer"
          >
            {WF.commit} <code>{commit.slice(0, 7)}</code>
          </a>
        ) : null}
      </footer>
    </article>
  );
}

export function Workflow({
  evidence = EVIDENCE,
}: {
  evidence?: PublicEvidence | null;
}) {
  const data = evidence ?? EMPTY_EVIDENCE;
  const worklogHref = data.sourceRef
    ? (evidenceSourceUrl('AI_WORKLOG.md', data.sourceRef) ?? LINKS.worklog)
    : LINKS.worklog;
  const { sessions, aggregates: agg } = data;
  const block = (n: number) => data.narrative.find((b) => b.number === n);
  const timeBlock = block(2);
  const planned = timeBlock?.table ?? [];
  const contexts = sessions.filter((s) => s.context);
  const { receipts, others } = receiptSessions(sessions);
  const phases = Object.entries(agg.minutesByPhase) as [WorklogPhase, number][];
  const maxPhase = Math.max(1, ...phases.map(([, m]) => m));
  const tokensKnown = agg.tokens.reportingSessions > 0;

  const models = uniqueModels(sessions);
  const ownSessions = sessions.filter((s) => s.actor === 'me');
  const extensions = extensionUsage(sessions).reduce<
    { name: string; sessions: PublicSession[] }[]
  >((list, { name, sessions: used }) => {
    const shown = displayExtension(name);
    const row = list.find((r) => r.name === shown);
    if (row) row.sessions.push(...used);
    else list.push({ name: shown, sessions: [...used] });
    return list;
  }, []);

  return (
    <section className={`${screens.page} ${styles.page}`}>
      <div className={styles.intro}>
        <p className={screens.eyebrow}>{COPY.workflow}</p>
        <h1 tabIndex={-1} className={styles.title}>
          {COPY.workflowTitle}
        </h1>
        <p className={styles.lead}>{WF.lead}</p>
        <div className={styles.sourceStrip}>
          <Provenance kind="real" />
          <p>
            {WF.provenance} {WF.sourceNote}
            {data.issues.warnings > 0
              ? ` ${WF.hidden(data.issues.warnings)}`
              : ''}
          </p>
          {worklogHref ? (
            <a href={worklogHref} target="_blank" rel="noreferrer">
              {WF.openWorklog}
            </a>
          ) : null}
        </div>
        {evidence ? null : (
          <p className={styles.notice} role="note">
            {WF.missing}
          </p>
        )}
      </div>

      {evidence ? <Overview evidence={data} /> : null}
      {block(1) ? (
        <Fold summary={OVERVIEW.stages}>
          <Narrative block={block(1)} />
        </Fold>
      ) : null}

      <nav className={styles.toc} aria-label={WF.contents}>
        <p className={styles.kicker}>{OVERVIEW.details}</p>
        <p className={styles.tocLead}>{OVERVIEW.detailsLead}</p>
        <ol>
          {ANCHORS.map((a, i) => (
            <li key={a.id}>
              <button type="button" onClick={() => jump(a.id)}>
                <span className={styles.num}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {a.label}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <Section id="tools" index={1}>
        <p className={styles.prose}>{WF.modelsSummary(models)}</p>
        <h3 className={styles.h3}>{WF.whoDid}</h3>
        <div className={styles.actors}>
          {actorRows(sessions).map((row) => (
            <article key={row.actor} className={styles.actorCard}>
              <h4>{ACTOR_LABEL[row.actor]}</h4>
              <p className={styles.actorCount}>
                {WF.sessionsCount(row.sessions)}
              </p>
              <dl className={styles.fields}>
                {row.actor !== 'me' ? (
                  <div className={styles.field}>
                    <dt>{WF.model}</dt>
                    <dd>
                      {row.models.length
                        ? Array.from(
                            new Set(row.models.map(displayModel)),
                          ).join(', ')
                        : WF.modelUnknown}
                    </dd>
                  </div>
                ) : null}
                <div className={styles.field}>
                  <dt>{WF.phases}</dt>
                  <dd>{row.phases.map((p) => PHASE_LABEL[p]).join(', ')}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
        {block(3) ? (
          <Fold summary={WF.splitFold}>
            <Narrative block={block(3)} />
          </Fold>
        ) : null}
      </Section>

      <Section id="extensions" index={2}>
        {extensions.length ? (
          <ul className={styles.entries}>
            {extensions.map(({ name, sessions: used }) => (
              <li key={name}>
                <span>{EXTENSION_RU[name] ?? name}</span>
                {EXTENSION_RU[name] ? (
                  <span className={styles.original} lang={textLang(name)}>
                    <span className={styles.originalLabel}>
                      {WF.recordedAs}{' '}
                    </span>
                    {name}
                  </span>
                ) : null}
                <span className={styles.entryMeta}>
                  {WF.usedIn}: {used.map((s) => s.id).join(', ')}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.muted}>{WF.noExtensions}</p>
        )}
      </Section>

      <Section id="tasks" index={3}>
        <h3 className={styles.h3}>{WF.timeline}</h3>
        <Timeline sessions={sessions} />
      </Section>

      <Section id="context" index={4}>
        <p className={styles.prose}>{WF.contextPractice}</p>
        <Narrative block={block(4)} />
        {contexts.length ? (
          <Fold summary={WF.contextBySession(contexts.length)}>
            <EntryList
              items={contexts.map((session) => ({
                session,
                text: session.context!,
              }))}
            />
          </Fold>
        ) : null}
      </Section>

      <Section id="prompts" index={5}>
        <Narrative block={block(5)} />
        <h3 className={styles.h3}>{WF.keyPrompts}</h3>
        {receipts.length ? (
          <div className={styles.receipts}>
            {receipts.map((s) => (
              <Receipt key={s.id} session={s} />
            ))}
          </div>
        ) : (
          <p className={styles.muted}>{WF.noneRecorded}</p>
        )}
        {others.length ? (
          <Fold summary={WF.otherKey(others.length)}>
            <ul className={styles.timeline}>
              {others.map((s) => (
                <li key={s.id}>
                  <SessionCard session={s} />
                </li>
              ))}
            </ul>
          </Fold>
        ) : null}
      </Section>

      <Section id="verification" index={6}>
        <Narrative block={block(7)} />
        <Fold
          summary={WF.verificationAll(entries(sessions, 'verification').length)}
        >
          <EntryList items={entries(sessions, 'verification')} />
        </Fold>
      </Section>

      <Section id="ai-errors" index={7}>
        <Narrative block={block(6)} />
        <Fold summary={WF.aiErrorsList(agg.aiErrorCount)}>
          <p className={styles.muted}>{WF.originalLanguage}</p>
          <EntryList items={entries(sessions, 'aiErrors')} />
        </Fold>
      </Section>

      <Section id="my-changes" index={8}>
        <p className={styles.prose}>{WF.myChangesNote}</p>
        <h3 className={styles.h3}>{WF.dutiesTitle}</h3>
        <ul className={styles.duties}>
          {DUTIES.map((duty) => (
            <li key={duty.title} className={styles.duty}>
              <strong>{duty.title}</strong>
              <span>{duty.text}</span>
              <span className={styles.entryMeta}>
                {WF.dutySessions(duty.sessions)}
              </span>
            </li>
          ))}
        </ul>
        <p className={styles.muted}>{WF.dutiesNote}</p>
        {ownSessions.length ? (
          <>
            <h3 className={styles.h3}>{WF.ownSessions(ownSessions.length)}</h3>
            <ul className={styles.entries}>
              {ownSessions.map((s) => (
                <li key={s.id}>
                  <span className={styles.entryMeta}>
                    {WF.ownerMeta(s.id, null)}
                  </span>
                  <span>{sessionTitle(s)}</span>
                  <span className={styles.original} lang={textLang(s.outcome)}>
                    <Rich text={s.outcome} />
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <h3 className={styles.h3}>{WF.myChangesList(agg.myChangeCount)}</h3>
        <p className={styles.muted}>{WF.myChangesRecorded}</p>
        <EntryList
          items={entries(sessions, 'myChanges')}
          translate={({ session, text }) =>
            ownerEntry(session, session.myChanges.indexOf(text))
          }
          meta={(session) =>
            WF.ownerMeta(
              session.id,
              session.actor === 'me' ? null : ACTOR_LABEL[session.actor],
            )
          }
        />
      </Section>

      <Section id="time" index={9}>
        <h3 className={styles.h3}>{WF.recorded}</h3>
        {agg.recordedMinutes > 0 ? (
          <>
            <ul className={styles.bars}>
              {phases.map(([phase, minutes]) => (
                <li key={phase}>
                  <span>{PHASE_LABEL[phase] ?? phase}</span>
                  <span className={styles.bar} aria-hidden="true">
                    <span style={{ width: `${(minutes / maxPhase) * 100}%` }} />
                  </span>
                  <span className={styles.barValue}>
                    {formatMinutes(minutes)}
                  </span>
                </li>
              ))}
            </ul>
            {agg.unknownDurationCount > 0 ? (
              <p className={styles.muted}>
                {WF.recordedPartial(agg.unknownDurationCount)}
              </p>
            ) : null}
          </>
        ) : (
          <p className={styles.prose}>{WF.recordedNone(agg.sessionCount)}</p>
        )}
        {agg.estimatedDurationCount > 0 ? (
          <p className={styles.muted}>
            {WF.estimatedApart(
              formatMinutes(agg.estimatedMinutes),
              agg.estimatedDurationCount,
            )}
          </p>
        ) : null}
        {timeBlock &&
        (timeBlock.paragraphs.length || timeBlock.items.length) ? (
          <>
            <h3 className={styles.h3}>{WF.ownerTime}</h3>
            <Narrative block={timeBlock} />
          </>
        ) : null}
        <h3 className={styles.h3}>{WF.planned}</h3>
        <p className={styles.muted}>{WF.plannedNote}</p>
        {planned.length > 1 ? (
          <table className={styles.table}>
            <thead>
              <tr>
                {planned[0]!.map((cell, i) => (
                  <th key={i} scope="col">
                    {planCell(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {planned.slice(1).map((row, r) => (
                <tr key={r}>
                  {row.map((cell, i) => (
                    <td key={i}>
                      {cell === '' || cell === '—' ? (
                        '—'
                      ) : (
                        <Inline text={planCell(cell)} />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className={styles.muted}>{NO_DATA}</p>
        )}
      </Section>

      <Section id="tokens" index={10}>
        {tokensKnown ? (
          <>
            <dl className={styles.stats}>
              {(
                [
                  [WF.tokenInput, agg.tokens.input],
                  [WF.tokenOutput, agg.tokens.output],
                  [WF.tokenTotal, agg.tokens.total],
                ] as const
              ).map(([name, value]) => (
                <div key={name} className={styles.stat}>
                  <dt>{name}</dt>
                  <dd className={value === null ? styles.none : undefined}>
                    {value ?? NO_DATA}
                  </dd>
                </div>
              ))}
            </dl>
            <p className={styles.muted}>
              {WF.tokensSome(agg.tokens.reportingSessions, agg.sessionCount)}
            </p>
          </>
        ) : (
          <p className={styles.prose}>{WF.tokensNone(agg.sessionCount)}</p>
        )}
      </Section>

      {block(8) ? (
        <section className={styles.section} aria-labelledby="next">
          <h2 id="next" className={styles.h2}>
            {WF.next}
          </h2>
          <Narrative block={block(8)} />
        </section>
      ) : null}
    </section>
  );
}
