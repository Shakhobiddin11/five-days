import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import {
  repositoryFileExists,
  scenarioClaimIssues,
} from '../../../scripts/evidence';
import { FEATURES } from '../../content/scenario.ru';
import type { FeaturedCase } from '../../engine/types';
import { aggregateSessions } from '../aggregate';
import { parseEvidence } from '../parse';
import { publicDecisions, toPublicEvidence } from '../public';
import type { WorklogSession } from '../types';

// Synthetic fixtures only — never real worklog evidence.
const block = (lines: string[]) => ['```worklog', ...lines, '```'].join('\n');
const base = (date: string, extra: string[] = []) =>
  block([
    'id: s-fixture-01',
    `date: ${date}`,
    'phase: engine',
    'actor: codex',
    'task: "t"',
    'outcome: "o"',
    'provenance: real',
    ...extra,
  ]);
const parse = (
  worklog: string | null,
  decisions: string | null = '',
  mode: 'lenient' | 'strict' = 'lenient',
) =>
  parseEvidence(
    {
      worklog: { file: 'W.md', text: worklog },
      decisions: { file: 'D.md', text: decisions },
    },
    { mode, fileExists: () => false },
  );

describe('dates (SPEC §10.2)', () => {
  it.each([
    '2026-12-03',
    '2026-12-03T10:40+03:00',
    '2026-12-03T10:40:15Z',
    '2026-12-03T23:59:59.5-05:30',
  ])('accepts %s', (date) => {
    const result = parse(base(date));
    expect(result.issues).toEqual([]);
    expect(result.sessions[0]?.date).toBe(date);
  });

  it.each([
    '2026-12-03T10:40', // time without a zone is ambiguous
    '2026-02-30', // no such day
    '2026-13-01',
    '2026-12-03T24:00Z',
    '03.12.2026',
  ])('rejects %s on the date line', (date) => {
    const result = parse(base(date));
    expect(result.sessions).toEqual([]);
    expect(result.issues.map((i) => [i.code, i.line])).toEqual([['schema', 3]]);
  });
});

describe('optional fields written as null (SPEC §10.2)', () => {
  it('accepts null for every optional session and decision field', () => {
    const result = parse(
      base('2026-12-03', [
        'durationMin: null',
        'estimated: null',
        'model: null',
        'extensions: null',
        'context: null',
        'prompt: null',
        'promptFile: null',
        'key: null',
        'aiErrors: null',
        'myChanges: null',
        'verification: null',
        'tokens: null',
        'commits: null',
      ]),
      [
        '```decision',
        'id: D-900',
        'date: 2026-12-03',
        'title: "t"',
        'decision: "d"',
        'reason: "r"',
        'alternatives: null',
        'feature: null',
        'kept: null',
        'evidence: ["s-fixture-01"]',
        '```',
      ].join('\n'),
    );
    expect(result.issues).toEqual([]);
    expect(result.sessions[0]).toMatchObject({ aiErrors: [], commits: [] });
    expect(result.sessions[0]?.estimated).toBeUndefined();
    expect(result.decisions[0]?.kept).toBeUndefined();
    expect(result.decisions[0]?.feature).toBeUndefined();
  });
});

describe('missing evidence files (SPEC §8.4)', () => {
  it('lenient: warns and still produces empty, valid evidence', () => {
    const result = parse(null, null);
    expect(result.issues.map((i) => [i.file, i.code, i.severity])).toEqual([
      ['D.md', 'missing-file', 'warning'],
      ['W.md', 'missing-file', 'warning'],
    ]);
    const evidence = toPublicEvidence(result, () => false);
    expect(evidence).toMatchObject({
      sessions: [],
      decisions: [],
      narrative: [],
      issues: { errors: 0, warnings: 2 },
    });
  });

  it('strict: a missing file is an error', () => {
    expect(parse(null, '', 'strict').issues).toMatchObject([
      { file: 'W.md', code: 'missing-file', severity: 'error' },
    ]);
  });
});

describe('repositoryFileExists', () => {
  const root = mkdtempSync(join(tmpdir(), 'five-days-repo-'));
  const outside = mkdtempSync(join(tmpdir(), 'five-days-outside-'));
  mkdirSync(join(root, 'docs', 'prompts'), { recursive: true });
  writeFileSync(join(root, 'docs', 'prompts', 'a.md'), 'prompt');
  writeFileSync(join(outside, 'secret.md'), 'outside');
  let linked = false;
  try {
    symlinkSync(join(outside, 'secret.md'), join(root, 'docs', 'link.md'));
    linked = true;
  } catch {
    // Symlinks need extra rights on some Windows setups.
  }
  afterAll(() => {
    rmSync(root, { recursive: true, force: true });
    rmSync(outside, { recursive: true, force: true });
  });

  it('accepts a regular file inside the repository', () => {
    expect(repositoryFileExists('docs/prompts/a.md', root)).toBe(true);
    expect(repositoryFileExists('./docs/prompts/a.md', root)).toBe(true);
  });

  it.each([
    ['a directory', 'docs/prompts'],
    ['a missing file', 'docs/prompts/b.md'],
    ['a parent segment', 'docs/../docs/prompts/a.md'],
    ['a Windows parent segment', 'docs\\..\\docs\\prompts\\a.md'],
    ['an escape', '../five-days-outside/secret.md'],
    ['an absolute path', join(root, 'docs', 'prompts', 'a.md')],
    ['a drive path', 'C:/Windows/win.ini'],
    ['a URL', 'https://example.com/a.md'],
    ['an empty segment', 'docs//prompts/a.md'],
    ['an empty path', ''],
  ])('rejects %s', (_, path) => {
    expect(repositoryFileExists(path, root)).toBe(false);
  });

  it.runIf(linked)('rejects a symlink that resolves outside', () => {
    expect(repositoryFileExists('docs/link.md', root)).toBe(false);
  });
});

describe('scenario claims marked real (SPEC §8.4)', () => {
  const feature = FEATURES[0]!;
  const placeholderCase: FeaturedCase = {
    provenance: 'placeholder',
    kind: 'reviewLog',
    promptExcerpt: 'Synthetic prompt',
    whatAiDid: 'Synthetic action',
    whyProblem: 'Synthetic rationale',
    howFixed: 'Synthetic resolution',
    defectCheck: 'tapTarget',
  };
  const realFeature = (evidenceId?: string) => ({
    ...feature,
    aiFailure: {
      ...feature.aiFailure,
      provenance: 'real' as const,
      evidenceId,
    },
  });

  it('allows modeled failures and a placeholder featured case', () => {
    const modeled = {
      ...feature,
      aiFailure: { ...feature.aiFailure, provenance: 'model' as const },
    };
    expect(
      scenarioClaimIssues(new Set(), {
        features: [modeled],
        featuredCase: placeholderCase,
      }),
    ).toEqual([]);
  });

  it('flags a real claim without a known worklog session', () => {
    const scenario = {
      features: [realFeature('s-missing')],
      featuredCase: placeholderCase,
    };
    expect(scenarioClaimIssues(new Set(['s-known']), scenario)).toHaveLength(1);
    expect(
      scenarioClaimIssues(new Set(['s-known']), {
        ...scenario,
        features: [realFeature()],
      }),
    ).toHaveLength(1);
    expect(scenarioClaimIssues(new Set(['s-missing']), scenario)).toEqual([]);
  });

  it('flags a real featured case without a known session', () => {
    const featuredCase = {
      ...placeholderCase,
      provenance: 'real' as const,
      evidenceId: 's-x',
    };
    expect(
      scenarioClaimIssues(new Set(), { features: [], featuredCase }),
    ).toHaveLength(1);
  });
});

const session = (extra: Partial<WorklogSession>): WorklogSession => ({
  id: 's-x',
  date: '2026-12-03',
  phase: 'engine',
  actor: 'codex',
  task: 't',
  outcome: 'o',
  provenance: 'real',
  ...extra,
});

describe('durations and tokens', () => {
  it('never adds estimated minutes to recorded time', () => {
    const result = aggregateSessions([
      session({ id: 's-a', durationMin: 40 }),
      session({ id: 's-b', durationMin: 25, estimated: true, phase: 'spec' }),
      session({ id: 's-c', durationMin: null }),
    ]);
    expect(result).toMatchObject({
      recordedMinutes: 40,
      estimatedMinutes: 25,
      estimatedDurationCount: 1,
      unknownDurationCount: 1,
      minutesByPhase: { engine: 40 },
      minutesByActor: { codex: 40 },
    });
  });

  it('keeps token fields that no tool reported unknown, not zero', () => {
    expect(
      aggregateSessions([
        session({
          tokens: {
            input: null,
            output: null,
            total: 1200,
            source: 'tool-reported',
          },
        }),
        session({
          id: 's-y',
          tokens: {
            input: null,
            output: null,
            total: null,
            source: 'unavailable',
          },
        }),
      ]).tokens,
    ).toEqual({ reportingSessions: 1, input: null, output: null, total: 1200 });
    expect(aggregateSessions([]).tokens).toEqual({
      reportingSessions: 0,
      input: null,
      output: null,
      total: null,
    });
  });
});

describe('publicDecisions', () => {
  const publishedIds = new Set(['s-a']);
  const decision = {
    id: 'D-900',
    date: '2026-12-03',
    title: 'Cut chat',
    decision: 'Not building chat',
    reason: 'No server',
    feature: 'chat',
    kept: false,
    evidence: ['s-a', 'TODO (owner): add session'],
  };

  it('leaves out decisions whose reason or text is still a placeholder', () => {
    expect(
      publicDecisions(
        [
          decision,
          { ...decision, id: 'D-901', reason: 'TODO (owner): explain' },
          { ...decision, id: 'D-902', decision: 'TODO' },
          { ...decision, id: 'D-903', feature: 'TODO' },
        ],
        publishedIds,
      ).map((d) => d.id),
    ).toEqual(['D-900']);
  });

  it('drops placeholder items but keeps genuine ones', () => {
    expect(publicDecisions([decision], publishedIds)[0]?.evidence).toEqual([
      's-a',
    ]);
  });

  it('keeps decisions that only mention TODOs as a word', () => {
    expect(
      publicDecisions(
        [{ ...decision, reason: 'TODOs only warn in build' }],
        publishedIds,
      ),
    ).toHaveLength(1);
  });

  it('drops placeholder sessions and decisions that lost their published support', () => {
    const evidence = toPublicEvidence(
      {
        ...parse(''),
        sessions: [
          session({ id: 's-a', durationMin: 40 }),
          session({ id: 's-b', task: 'TODO (owner): task', durationMin: 25 }),
          session({
            id: 's-c',
            outcome: 'TODO (owner): outcome',
            durationMin: 15,
          }),
        ],
        decisions: [
          { ...decision, evidence: ['s-a', 's-b', 's-c', 's-missing'] },
          { ...decision, id: 'D-901', evidence: ['s-b'] },
          { ...decision, id: 'D-902', evidence: [] },
          {
            ...decision,
            id: 'D-903',
            feature: undefined,
            kept: undefined,
            evidence: ['s-c'],
          },
          {
            ...decision,
            id: 'D-904',
            feature: undefined,
            kept: undefined,
            evidence: [],
          },
        ],
      },
      () => false,
    );

    expect(evidence.sessions.map(({ id }) => id)).toEqual(['s-a']);
    expect(evidence.aggregates).toMatchObject({
      sessionCount: 1,
      recordedMinutes: 40,
    });
    expect(
      evidence.decisions.map(({ id, evidence }) => [id, evidence]),
    ).toEqual([
      ['D-900', ['s-a']],
      ['D-904', []],
    ]);
  });
});
