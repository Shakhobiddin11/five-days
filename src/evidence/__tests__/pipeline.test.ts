import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { extractNarrative, parseEvidence, WorklogSessionSchema } from '..';
import { toPublicEvidence } from '../public';

// Synthetic fixtures only — never real worklog evidence.
const session = (fields: string) =>
  [
    '```worklog',
    'id: s-fixture-01',
    'date: 2026-01-01',
    'phase: engine',
    'actor: codex',
    'task: "fixture task"',
    'outcome: "fixture outcome"',
    'provenance: real',
    fields,
    '```',
  ]
    .filter(Boolean)
    .join('\n');

const decision = [
  '```decision',
  'id: D-900',
  'date: 2026-01-01',
  'title: "Fixture"',
  'decision: "d"',
  'reason: "r"',
  'evidence: ["s-fixture-01"]',
  '```',
].join('\n');

const run = (
  worklog: string,
  {
    mode = 'lenient',
    decisions = decision,
    files = [] as string[],
  }: { mode?: 'lenient' | 'strict'; decisions?: string; files?: string[] } = {},
) =>
  parseEvidence(
    {
      worklog: { file: 'W.md', text: worklog },
      decisions: { file: 'D.md', text: decisions },
    },
    { mode, fileExists: (path) => files.includes(path) },
  );

const summary = (issues: { code: string; line: number; file: string }[]) =>
  issues.map((i) => [i.file, i.line, i.code]);

describe('parseEvidence', () => {
  it('parses valid sessions and decisions with no issues', () => {
    const result = run(
      session(
        [
          'durationMin: 45',
          'model: "fixture-model"',
          'extensions: null',
          'key: true',
          'tokens: { input: 10, output: 5, total: 15, source: tool-reported }',
        ].join('\n'),
      ),
    );
    expect(result.issues).toEqual([]);
    expect(result.sessions).toHaveLength(1);
    expect(result.sessions[0]).toMatchObject({
      id: 's-fixture-01',
      extensions: [],
      aiErrors: [],
      durationMin: 45,
    });
    expect(result.decisions.map((d) => d.id)).toEqual(['D-900']);
    expect(result.aggregates).toMatchObject({
      recordedMinutes: 45,
      minutesByPhase: { engine: 45 },
      tokens: { reportingSessions: 1, total: 15 },
    });
  });

  it('reports YAML syntax errors at the absolute line and drops the block', () => {
    const worklog = [
      '# Log',
      '',
      session('').replace('outcome: "fixture outcome"', 'outcome: [unclosed'),
    ].join('\n');
    const result = run(worklog);
    expect(result.sessions).toEqual([]);
    // Fence on line 3; `outcome: [unclosed` is line 9. YAML notices the open
    // flow sequence on the next line (10), and the issue points there, not at
    // the fence (line 3) or the first content line (4).
    expect(
      result.issues
        .filter((i) => i.code === 'yaml-syntax')
        .map((i) => [i.line, i.severity]),
    ).toEqual([[10, 'error']]);
  });

  it('reports schema errors on the line of the offending field', () => {
    const worklog = session('durationMin: -5\ncolour: blue').replace(
      'phase: engine',
      'phase: coding',
    );
    const result = run(worklog);
    expect(result.sessions).toEqual([]);
    expect(summary(result.issues)).toEqual([
      ['D.md', 7, 'unknown-reference'],
      ['W.md', 4, 'schema'],
      ['W.md', 9, 'schema'],
      ['W.md', 10, 'schema'],
    ]);
    expect(result.issues.find((i) => i.line === 10)?.message).toContain(
      '`colour`',
    );
  });

  it('rejects token numbers that were not tool-reported', () => {
    const result = run(
      session(
        'tokens: { input: 100, output: null, total: null, source: unavailable }',
      ),
    );
    expect(result.sessions).toEqual([]);
    expect(result.issues.map((i) => i.code)).toContain('schema');
  });

  it('keeps soft rules as warnings in lenient mode and errors in strict mode', () => {
    const worklog = session('promptFile: "docs/prompts/missing.md"');
    const decisions = decision.replace('s-fixture-01', 's-unknown');
    const lenient = run(worklog, { decisions });
    const strict = run(worklog, { decisions, mode: 'strict' });
    expect(lenient.sessions).toHaveLength(1);
    expect(lenient.issues.map((i) => [i.code, i.severity])).toEqual([
      ['unknown-reference', 'warning'],
      ['missing-prompt-file', 'warning'],
    ]);
    expect(strict.issues.every((i) => i.severity === 'error')).toBe(true);
  });

  it('reports missing required fields once, without schema noise', () => {
    const result = run(session('').replace('task: "fixture task"\n', ''));
    expect(summary(result.issues)).toEqual([
      ['D.md', 7, 'unknown-reference'],
      ['W.md', 1, 'missing-field'],
    ]);
  });

  it('accepts every block in the real AI_WORKLOG.md and DECISIONS.md', () => {
    const read = (file: string) => ({ file, text: readFileSync(file, 'utf8') });
    const result = parseEvidence(
      { worklog: read('AI_WORKLOG.md'), decisions: read('DECISIONS.md') },
      { mode: 'lenient', fileExists: () => true },
    );
    expect(result.issues.filter((i) => i.severity === 'error')).toEqual([]);
    expect(result.sessions.length).toBeGreaterThanOrEqual(19);
    expect(result.decisions.length).toBeGreaterThanOrEqual(34);
    expect(result.narrative.map((n) => n.number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9,
    ]);
  });
});

describe('WorklogSessionSchema', () => {
  it('requires provenance real and a known actor', () => {
    const base = {
      id: 's-x',
      date: '2026-01-01',
      phase: 'spec',
      actor: 'me',
      task: 't',
      outcome: 'o',
      provenance: 'real',
    };
    expect(WorklogSessionSchema.safeParse(base).success).toBe(true);
    expect(
      WorklogSessionSchema.safeParse({ ...base, provenance: 'model' }).success,
    ).toBe(false);
    expect(
      WorklogSessionSchema.safeParse({ ...base, actor: 'gemini' }).success,
    ).toBe(false);
  });
});

describe('toPublicEvidence', () => {
  it('drops owner placeholders instead of showing them, and recounts', () => {
    const parsed = run(
      session(
        [
          'prompt: "TODO (owner): paste"',
          'promptFile: "docs/prompts/p.md"',
          'myChanges: ["TODO (owner): fill", "Rewrote the gate"]',
          'aiErrors: ["Wrong path"]',
          'verification: ["unit tests", "owner review (TODO)"]',
        ].join('\n'),
      ),
      { files: ['docs/prompts/p.md'] },
    );
    const evidence = toPublicEvidence(parsed, (p) => p === 'docs/prompts/p.md');
    expect(evidence.sessions[0]).toMatchObject({
      prompt: null,
      promptFile: 'docs/prompts/p.md',
      promptFileExists: true,
      myChanges: ['Rewrote the gate'],
      verification: ['unit tests'],
    });
    expect(evidence.aggregates.myChangeCount).toBe(1);
    expect(evidence.aggregates.aiErrorCount).toBe(1);
    // The lenient build still counts the three TODO warnings it hid.
    expect(evidence.issues).toEqual({ errors: 0, warnings: 3 });
    expect(JSON.stringify(evidence)).not.toMatch(/\bTODO\b/);
  });
});

describe('extractNarrative', () => {
  it('keeps prose, items and tables but not comments or fenced blocks', () => {
    const blocks = extractNarrative(
      [
        '# Title',
        '> format note',
        '## 2. Time',
        '| Phase | Planned |',
        '|---|---|',
        '| setup | 2 |',
        '## 4. Context',
        'First line',
        'continues [link](docs/a.md).',
        '',
        '<!-- hidden note -->',
        '- item `one`',
        '```worklog',
        'id: s-x',
        '```',
      ].join('\n'),
    );
    expect(blocks).toEqual([
      {
        number: 2,
        title: 'Time',
        paragraphs: [],
        items: [],
        table: [
          ['Phase', 'Planned'],
          ['setup', '2'],
        ],
      },
      {
        number: 4,
        title: 'Context',
        paragraphs: ['First line continues [link](docs/a.md).'],
        items: ['item `one`'],
        table: [],
      },
    ]);
  });
});
