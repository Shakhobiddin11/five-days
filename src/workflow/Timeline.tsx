import { useId, useRef, useState } from 'react';
import type { PublicSession } from '../evidence/public';
import { ACTOR_LABEL, ACTOR_ORDER, PHASE_LABEL, WF } from './copy.ru';
import type { WorklogPhase } from '../evidence/types';
import { type EntryType, filterSessions, type TimelineFilter } from './select';
import { evidenceBasis } from './display';
import { SessionCard } from './SessionCard';
import styles from './Workflow.module.css';

const PHASES = Object.keys(PHASE_LABEL) as WorklogPhase[];
const TYPES: EntryType[] = ['all', 'prompt', 'ai-error', 'my-fix'];
export const INITIAL_SESSIONS = 8;

export function Timeline({ sessions }: { sessions: readonly PublicSession[] }) {
  const id = useId();
  const [filter, setFilter] = useState<TimelineFilter>({
    actor: 'all',
    phase: 'all',
    type: 'all',
  });
  const actors = ACTOR_ORDER.filter((a) => sessions.some((s) => s.actor === a));
  const phases = PHASES.filter((p) => sessions.some((s) => s.phase === p));
  const [expanded, setExpanded] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const shown = filterSessions(sessions, filter);
  const filtered =
    filter.actor !== 'all' || filter.phase !== 'all' || filter.type !== 'all';
  // Progressive disclosure: the first sessions, then the rest on request.
  // A filter always shows every match.
  const visible =
    expanded || filtered ? shown : shown.slice(0, INITIAL_SESSIONS);

  return (
    <div>
      <div className={styles.filters}>
        <label className={styles.filter} htmlFor={`${id}-actor`}>
          <span>{WF.filterActor}</span>
          <select
            id={`${id}-actor`}
            value={filter.actor}
            onChange={(e) =>
              setFilter({
                ...filter,
                actor: e.target.value as TimelineFilter['actor'],
              })
            }
          >
            <option value="all">{WF.all}</option>
            {actors.map((a) => (
              <option key={a} value={a}>
                {ACTOR_LABEL[a]}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.filter} htmlFor={`${id}-phase`}>
          <span>{WF.filterPhase}</span>
          <select
            id={`${id}-phase`}
            value={filter.phase}
            onChange={(e) =>
              setFilter({
                ...filter,
                phase: e.target.value as TimelineFilter['phase'],
              })
            }
          >
            <option value="all">{WF.all}</option>
            {phases.map((p) => (
              <option key={p} value={p}>
                {PHASE_LABEL[p]}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.filter} htmlFor={`${id}-type`}>
          <span>{WF.filterType}</span>
          <select
            id={`${id}-type`}
            value={filter.type}
            onChange={(e) =>
              setFilter({ ...filter, type: e.target.value as EntryType })
            }
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {WF.types[t]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {sessions.some((s) => evidenceBasis(s).retrospective) ? (
        <p className={styles.muted}>{WF.timelineOrder}</p>
      ) : null}
      <p className={styles.count} role="status">
        {WF.shown(visible.length, sessions.length)}
      </p>
      {visible.length ? (
        <ol className={styles.timeline} ref={list}>
          {visible.map((s) => (
            <li key={s.id}>
              <SessionCard session={s} />
            </li>
          ))}
        </ol>
      ) : (
        <p className={styles.muted}>{WF.emptyFilter}</p>
      )}
      {visible.length < shown.length ? (
        <button
          type="button"
          className={`button button-secondary ${styles.more}`}
          onClick={() => {
            setExpanded(true);
            // The button disappears: keep focus on the first new session.
            requestAnimationFrame(() =>
              list.current
                ?.querySelector<HTMLElement>(
                  `li:nth-child(${INITIAL_SESSIONS + 1}) summary`,
                )
                ?.focus(),
            );
          }}
        >
          {WF.showAll(shown.length)}
        </button>
      ) : null}
    </div>
  );
}
