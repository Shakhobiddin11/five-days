import type { WorklogSession } from './types';

export interface EvidenceAggregates {
  sessionCount: number;
  /** Sum of `durationMin` over sessions with a recorded duration. */
  recordedMinutes: number;
  /** Sessions with `durationMin` null/absent — excluded from all time totals. */
  unknownDurationCount: number;
  /** Sessions whose recorded duration is marked `estimated: true`. */
  estimatedDurationCount: number;
  minutesByPhase: Record<string, number>;
  minutesByActor: Record<string, number>;
  sessionsByActor: Record<string, number>;
  aiErrorCount: number;
  myChangeCount: number;
  actors: string[];
  models: string[];
  extensions: string[];
  /** Only tokens with `source: tool-reported`; never derived or estimated. */
  tokens: {
    reportingSessions: number;
    input: number;
    output: number;
    total: number;
  };
}

const add = (map: Record<string, number>, key: string, value: number) => {
  map[key] = (map[key] ?? 0) + value;
};
const sortedUnique = (values: Iterable<string>) =>
  Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));

/**
 * Aggregates of SPEC §10.4, computed from **actual recorded time** only
 * (SPEC §0.1). Planned hours never enter here. Token sums include only
 * numbers a tool reported; a session's missing `total` is not computed from
 * `input + output`.
 */
export function aggregateSessions(
  sessions: readonly WorklogSession[],
): EvidenceAggregates {
  const result: EvidenceAggregates = {
    sessionCount: sessions.length,
    recordedMinutes: 0,
    unknownDurationCount: 0,
    estimatedDurationCount: 0,
    minutesByPhase: {},
    minutesByActor: {},
    sessionsByActor: {},
    aiErrorCount: 0,
    myChangeCount: 0,
    actors: [],
    models: [],
    extensions: [],
    tokens: { reportingSessions: 0, input: 0, output: 0, total: 0 },
  };

  for (const session of sessions) {
    add(result.sessionsByActor, session.actor, 1);
    const minutes = session.durationMin;
    if (typeof minutes === 'number' && Number.isFinite(minutes)) {
      result.recordedMinutes += minutes;
      add(result.minutesByPhase, session.phase, minutes);
      add(result.minutesByActor, session.actor, minutes);
      if (session.estimated) result.estimatedDurationCount += 1;
    } else {
      result.unknownDurationCount += 1;
    }
    result.aiErrorCount += session.aiErrors?.length ?? 0;
    result.myChangeCount += session.myChanges?.length ?? 0;

    const tokens = session.tokens;
    if (tokens?.source === 'tool-reported') {
      result.tokens.reportingSessions += 1;
      result.tokens.input += tokens.input ?? 0;
      result.tokens.output += tokens.output ?? 0;
      result.tokens.total += tokens.total ?? 0;
    }
  }

  result.actors = sortedUnique(sessions.map((s) => s.actor));
  result.models = sortedUnique(
    sessions.flatMap((s) => (s.model ? [s.model] : [])),
  );
  result.extensions = sortedUnique(sessions.flatMap((s) => s.extensions ?? []));
  return result;
}
