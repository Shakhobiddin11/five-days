import type { PublicEvidence, PublicSession } from '../evidence/public';
import type { WorklogActor, WorklogPhase } from '../evidence/types';
import { ACTOR_ORDER } from './copy.ru';

export type EntryType = 'all' | 'prompt' | 'ai-error' | 'my-fix';
export interface TimelineFilter {
  actor: WorklogActor | 'all';
  phase: WorklogPhase | 'all';
  type: EntryType;
}

export const hasPrompt = (s: PublicSession) =>
  Boolean(s.prompt) || s.promptFileExists;

export function filterSessions(
  sessions: readonly PublicSession[],
  { actor, phase, type }: TimelineFilter,
) {
  return sessions.filter(
    (s) =>
      (actor === 'all' || s.actor === actor) &&
      (phase === 'all' || s.phase === phase) &&
      (type === 'all' ||
        (type === 'prompt' && hasPrompt(s)) ||
        (type === 'ai-error' && s.aiErrors.length > 0) ||
        (type === 'my-fix' && s.myChanges.length > 0)),
  );
}

const unique = <T>(values: Iterable<T>) => Array.from(new Set(values));

export interface ActorRow {
  actor: WorklogActor;
  sessions: number;
  phases: WorklogPhase[];
  models: string[];
  tasks: string[];
}

/** «Кто что делал»: one row per actor that appears in the log. */
export function actorRows(sessions: readonly PublicSession[]): ActorRow[] {
  return ACTOR_ORDER.flatMap((actor) => {
    const own = sessions.filter((s) => s.actor === actor);
    if (own.length === 0) return [];
    return [
      {
        actor,
        sessions: own.length,
        phases: unique(own.map((s) => s.phase)),
        models: unique(own.flatMap((s) => (s.model ? [s.model] : []))),
        tasks: own.map((s) => s.task),
      },
    ];
  });
}

/** Extension → the sessions that recorded it, in log order. */
export function extensionUsage(sessions: readonly PublicSession[]) {
  const usage = new Map<string, PublicSession[]>();
  for (const s of sessions)
    for (const name of s.extensions)
      usage.set(name, [...(usage.get(name) ?? []), s]);
  return Array.from(usage, ([name, used]) => ({ name, sessions: used }));
}

/**
 * 3–5 receipts for «Как я ставил задачи»: `key: true` sessions whose full
 * prompt is saved in the repository first, then key sessions with prompt
 * text only. Log order is kept; nothing is ranked by the site.
 */
export function receiptSessions(sessions: readonly PublicSession[], limit = 5) {
  const key = sessions.filter((s) => s.key && hasPrompt(s));
  const saved = key.filter((s) => s.promptFileExists);
  const picked = new Set(
    [...saved, ...key.filter((s) => !s.promptFileExists)].slice(0, limit),
  );
  return {
    receipts: key.filter((s) => picked.has(s)),
    others: sessions.filter((s) => s.key && !picked.has(s)),
  };
}

export interface Entry {
  session: PublicSession;
  text: string;
}
export const entries = (
  sessions: readonly PublicSession[],
  field: 'aiErrors' | 'myChanges' | 'verification',
): Entry[] =>
  sessions.flatMap((session) =>
    session[field].map((text) => ({ session, text })),
  );

export const EMPTY_EVIDENCE: PublicEvidence = {
  version: 1,
  sessions: [],
  decisions: [],
  aggregates: {
    sessionCount: 0,
    recordedMinutes: 0,
    unknownDurationCount: 0,
    estimatedDurationCount: 0,
    estimatedMinutes: 0,
    minutesByPhase: {},
    minutesByActor: {},
    sessionsByActor: {},
    aiErrorCount: 0,
    myChangeCount: 0,
    actors: [],
    models: [],
    extensions: [],
    tokens: { reportingSessions: 0, input: null, output: null, total: null },
  },
  narrative: [],
  issues: { errors: 0, warnings: 0 },
};
