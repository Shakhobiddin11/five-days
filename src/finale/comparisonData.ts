import { EVIDENCE, WEEK_CATEGORY_BY_PHASE } from '../content/evidence';
import { FEATURES } from '../content/scenario.ru';
import type { RunState } from '../engine/types';
import { aggregateSessions } from '../evidence/aggregate';
import type { DecisionRecord, WorklogSession } from '../evidence/types';

export type ComparisonEvidence = {
  sessions: readonly WorklogSession[];
  decisions: readonly DecisionRecord[];
  sourceRef?: string;
};

export const comparisonEvidence: ComparisonEvidence = EVIDENCE ?? {
  sessions: [],
  decisions: [],
};

export function recordedWeek(sessions: readonly WorklogSession[]) {
  const actual = aggregateSessions(
    sessions.map((session) =>
      (session.durationMin ?? 0) < 0
        ? { ...session, durationMin: null }
        : session,
    ),
  );
  const minutes = { build: 0, review: 0, layers: 0, fixes: 0 };
  for (const [phase, category] of Object.entries(WEEK_CATEGORY_BY_PHASE))
    minutes[category] += actual.minutesByPhase[phase] ?? 0;
  const missing = actual.unknownDurationCount;
  const estimated = actual.estimatedDurationCount;
  const recorded = actual.sessionCount - missing - estimated;
  return { minutes, recorded, missing, estimated };
}

export function compareDecisions(
  state: RunState,
  evidence: ComparisonEvidence,
) {
  const sessionIds = new Set(evidence.sessions.map(({ id }) => id));
  const latest = new Map(
    evidence.decisions.map((decision) => [decision.feature, decision]),
  );
  const decisions = FEATURES.filter(({ mandatory }) => !mandatory).map(
    ({ id, title }) => {
      const current = latest.get(id);
      const real =
        typeof current?.kept === 'boolean' &&
        current.evidence?.some((session) => sessionIds.has(session))
          ? { id: current.id, kept: current.kept, reason: current.reason }
          : null;
      const visitorKept = state.kept.includes(id);
      return {
        id,
        title,
        visitorKept,
        real,
        differs: real !== null && visitorKept !== real.kept,
      };
    },
  );
  return decisions.sort((a, b) => Number(b.differs) - Number(a.differs));
}
