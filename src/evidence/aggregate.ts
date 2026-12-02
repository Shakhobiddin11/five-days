import type { WorklogSession } from './types';

export interface EvidenceAggregates {
  sessionCount: number;
  /** Sum of `durationMin` over sessions timed during the work (not estimated). */
  recordedMinutes: number;
  /** Sessions with `durationMin` null/absent — excluded from all time totals. */
  unknownDurationCount: number;
  /** Sessions whose duration was estimated afterwards (`estimated: true`). */
  estimatedDurationCount: number;
  /** Sum of estimated durations; kept apart and never added to recorded time. */
  estimatedMinutes: number;
  /** Recorded (not estimated) minutes only. */
  minutesByPhase: Record<string, number>;
  /** Recorded (not estimated) minutes only. */
  minutesByActor: Record<string, number>;
  sessionsByActor: Record<string, number>;
  aiErrorCount: number;
  myChangeCount: number;
  actors: string[];
  models: string[];
  extensions: string[];
  /**
   * Only tokens with `source: tool-reported`; never derived or estimated.
   * A field is `null` (unknown) unless at least one reporting session gave a
   * number for it; `total` is never computed from `input + output`.
   */
  tokens: {
    reportingSessions: number;
    input: number | null;
    output: number | null;
    total: number | null;
  };
}

const add = (map: Record<string, number>, key: string, value: number) => {
  map[key] = (map[key] ?? 0) + value;
};
const sortedUnique = (values: Iterable<string>) =>
  Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));

/**
 * Aggregates of SPEC §10.4, computed from **actual recorded time** only
 * (SPEC §0.1). Planned hours never enter here, and durations estimated
 * afterwards (`estimated: true`) are summed separately. Token sums include only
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
  };
  const addToken = (
    key: 'input' | 'output' | 'total',
    value: number | null,
  ) => {
    if (value !== null) result.tokens[key] = (result.tokens[key] ?? 0) + value;
  };

  for (const session of sessions) {
    add(result.sessionsByActor, session.actor, 1);
    const minutes = session.durationMin;
    if (typeof minutes !== 'number' || !Number.isFinite(minutes)) {
      result.unknownDurationCount += 1;
    } else if (session.estimated) {
      result.estimatedDurationCount += 1;
      result.estimatedMinutes += minutes;
    } else {
      result.recordedMinutes += minutes;
      add(result.minutesByPhase, session.phase, minutes);
      add(result.minutesByActor, session.actor, minutes);
    }
    result.aiErrorCount += session.aiErrors?.length ?? 0;
    result.myChangeCount += session.myChanges?.length ?? 0;

    const tokens = session.tokens;
    if (tokens?.source === 'tool-reported') {
      result.tokens.reportingSessions += 1;
      addToken('input', tokens.input);
      addToken('output', tokens.output);
      addToken('total', tokens.total);
    }
  }

  result.actors = sortedUnique(sessions.map((s) => s.actor));
  result.models = sortedUnique(
    sessions.flatMap((s) => (s.model ? [s.model] : [])),
  );
  result.extensions = sortedUnique(sessions.flatMap((s) => s.extensions ?? []));
  return result;
}
