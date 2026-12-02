import { FEATURES } from '../content/scenario.ru';
import { hoursBreakdown } from '../engine/selectors';
import type { RunState } from '../engine/types';
import type {
  DecisionRecord,
  WorklogPhase,
  WorklogSession,
} from '../evidence/types';

export type ComparisonEvidence = {
  sessions: readonly WorklogSession[];
  decisions: readonly DecisionRecord[];
};

const generated = import.meta.glob<ComparisonEvidence>(
  '../content/generated/evidence.json',
  { eager: true, import: 'default' },
);

export const comparisonEvidence: ComparisonEvidence = generated[
  '../content/generated/evidence.json'
] ?? { sessions: [], decisions: [] };

type Category = keyof ReturnType<typeof hoursBreakdown>;

// The journal records time by phase. This grouping keeps every recorded
// minute in one category without estimating a split within a session.
const categoryByPhase: Record<WorklogPhase, Category> = {
  concept: 'build',
  spec: 'build',
  setup: 'build',
  content: 'build',
  engine: 'build',
  preview: 'build',
  screens: 'build',
  'qa-checks': 'layers',
  evidence: 'build',
  polish: 'fixes',
  testing: 'review',
  release: 'build',
};

export function recordedWeek(sessions: readonly WorklogSession[]) {
  const minutes = { build: 0, review: 0, layers: 0, fixes: 0 };
  let recorded = 0;
  let missing = 0;
  let estimated = 0;

  for (const session of sessions) {
    const duration = session.durationMin;
    if (
      typeof duration !== 'number' ||
      !Number.isFinite(duration) ||
      duration < 0
    ) {
      missing++;
    } else if (session.estimated) {
      estimated++;
    } else {
      recorded++;
      minutes[categoryByPhase[session.phase]] += duration;
    }
  }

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
