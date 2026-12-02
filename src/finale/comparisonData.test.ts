import { describe, expect, it } from 'vitest';
import { ALL_SELF_MIN } from '../engine/presets';
import type { DecisionRecord, WorklogSession } from '../evidence/types';
import { compareDecisions, recordedWeek } from './comparisonData';

const session: WorklogSession = {
  id: 's-2026-12-02-01',
  actor: 'codex',
  date: '2026-12-02',
  phase: 'engine',
  task: 'Fixture session',
  outcome: 'Fixture outcome',
  provenance: 'real',
};

const decision: DecisionRecord = {
  id: 'D-001',
  date: '2026-12-02',
  title: 'Fixture decision',
  decision: 'Fixture choice',
  reason: 'Fixture reason',
  evidence: [session.id],
};

describe('week comparison', () => {
  it('distinguishes recorded minutes from unknown and estimated durations', () => {
    const result = recordedWeek([
      { ...session, durationMin: 35 },
      { ...session, phase: 'testing', durationMin: 10 },
      { ...session, phase: 'qa-checks', durationMin: 12 },
      { ...session, phase: 'polish', durationMin: 5 },
      { ...session, durationMin: 80, estimated: true },
      { ...session, durationMin: null },
      { ...session },
    ]);

    expect(result).toEqual({
      minutes: { build: 35, review: 10, layers: 12, fixes: 5 },
      recorded: 4,
      missing: 2,
      estimated: 1,
    });
  });

  it('prioritizes documented differences and leaves unverified decisions unknown', () => {
    const rows = compareDecisions(ALL_SELF_MIN, {
      sessions: [session],
      decisions: [
        { ...decision, feature: 'chat', kept: true },
        { ...decision, feature: 'chat', kept: false, evidence: [] },
        { ...decision, feature: 'darkTheme', kept: false },
        { ...decision, feature: 'sound', kept: true },
        {
          ...decision,
          feature: 'onboarding',
          kept: true,
          evidence: ['missing'],
        },
      ],
    });

    expect(rows).toHaveLength(6);
    expect(rows[0]).toMatchObject({
      id: 'sound',
      visitorKept: false,
      differs: true,
      real: { kept: true, reason: 'Fixture reason' },
    });
    expect(rows.find(({ id }) => id === 'darkTheme')).toMatchObject({
      differs: false,
      real: { kept: false },
    });
    expect(rows.find(({ id }) => id === 'chat')?.real).toBeNull();
    expect(rows.find(({ id }) => id === 'onboarding')?.real).toBeNull();
  });
});
