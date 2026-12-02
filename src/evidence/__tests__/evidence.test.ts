import { describe, expect, it } from 'vitest';
import {
  aggregateSessions,
  checkEvidenceRules,
  checkRequiredFields,
  extractFencedBlocks,
  extractNarrativeSections,
  lineOfKey,
  type DecisionRecord,
  type FencedBlock,
  type Located,
  type WorklogSession,
} from '..';

// Synthetic fixtures only — never real worklog evidence.
const session = (overrides: Partial<WorklogSession> = {}): WorklogSession => ({
  id: 's-fixture-01',
  date: '2026-01-01',
  phase: 'engine',
  actor: 'codex',
  task: 'fixture task',
  outcome: 'fixture outcome',
  provenance: 'real',
  ...overrides,
});

const block = (
  text: string,
  kind: FencedBlock['kind'] = 'worklog',
  fenceLine = 10,
): FencedBlock => ({
  kind,
  file: 'FIXTURE.md',
  fenceLine,
  contentLine: fenceLine + 1,
  text,
});

const located = <T>(
  data: T,
  text: string,
  kind: FencedBlock['kind'],
  fenceLine = 10,
): Located<T> => ({
  block: block(text, kind, fenceLine),
  data,
});

describe('extractFencedBlocks', () => {
  it('extracts worklog and decision blocks with line numbers', () => {
    const md = [
      '# Title', // 1
      '', // 2
      '```worklog', // 3
      'id: s-fixture-01', // 4
      'phase: engine', // 5
      '```', // 6
      '', // 7
      '~~~decision', // 8
      'id: D-900', // 9
      '~~~', // 10
    ].join('\r\n');
    const { blocks, issues } = extractFencedBlocks(md, 'F.md');
    expect(issues).toEqual([]);
    expect(blocks).toEqual([
      {
        kind: 'worklog',
        file: 'F.md',
        fenceLine: 3,
        contentLine: 4,
        text: 'id: s-fixture-01\nphase: engine',
      },
      {
        kind: 'decision',
        file: 'F.md',
        fenceLine: 8,
        contentLine: 9,
        text: 'id: D-900',
      },
    ]);
  });

  it('ignores other languages and blocks nested in a longer fence', () => {
    const md = [
      '```ts',
      'const a = 1;',
      '```',
      '````markdown',
      '```worklog',
      'id: s-example',
      '```',
      '````',
      '```worklog extra info',
      'id: s-fixture-02',
      '```',
    ].join('\n');
    const { blocks, issues } = extractFencedBlocks(md, 'F.md');
    expect(blocks.map((b) => b.text)).toEqual(['id: s-fixture-02']);
    expect(blocks[0]?.fenceLine).toBe(9);
    // The nested ```worklog example is fence content, not a malformed fence.
    expect(issues).toEqual([]);
  });

  it('does not close a backtick fence with tildes or a shorter fence', () => {
    const md = ['````worklog', 'id: a', '~~~', '```', '````'].join('\n');
    const { blocks } = extractFencedBlocks(md, 'F.md');
    expect(blocks[0]?.text).toBe('id: a\n~~~\n```');
  });

  it('reports an unterminated evidence fence as an error', () => {
    const { blocks, issues } = extractFencedBlocks(
      'x\n```decision\nid: D-1\n',
      'F.md',
    );
    expect(blocks).toEqual([]);
    expect(issues).toEqual([
      expect.objectContaining({
        severity: 'error',
        code: 'unterminated-fence',
        line: 2,
      }),
    ]);
  });

  // Regressions (Codex review of PR #3): malformed fences hid TODOs.
  it('reports any unterminated fence, because it hides everything after it', () => {
    const md = [
      '````ts', // 1: a 4-backtick fence is never closed by ```
      'x',
      '```worklog', // 3: swallowed
      'task: TODO describe',
      '```',
    ].join('\n');
    const { blocks, issues } = extractFencedBlocks(md, 'F.md');
    expect(blocks).toEqual([]);
    expect(issues.map((i) => [i.code, i.line, i.severity])).toEqual([
      ['unterminated-fence', 1, 'error'],
    ]);
  });

  it('does not accept a closing fence with trailing text', () => {
    const md = '```worklog\ntask: TODO x\n``` end\n';
    expect(extractFencedBlocks(md, 'F.md').issues).toEqual([
      expect.objectContaining({ code: 'unterminated-fence', line: 1 }),
    ]);
  });

  it('reports evidence-like fences that would be silently ignored', () => {
    const md = [
      '```Worklog', // 1 wrong case
      'task: TODO a',
      '```',
      '```yaml decision', // 4 wrong info word
      'id: D-1',
      '```',
      '    ```worklog', // 7 indented code, not a fence
      '    task: TODO b',
      '    ```',
      '```worklog`x', // 10 backtick in info: not a fence
      '```worklog extra', // 11 valid
      'id: s-fixture-01',
      '```',
    ].join('\n');
    const { blocks, issues } = extractFencedBlocks(md, 'F.md');
    expect(blocks.map((b) => b.fenceLine)).toEqual([11]);
    expect(issues.map((i) => [i.code, i.line])).toEqual([
      ['malformed-fence', 1],
      ['malformed-fence', 4],
      ['malformed-fence', 7],
      ['malformed-fence', 10],
    ]);
    expect(issues.every((i) => i.severity === 'error')).toBe(true);
  });

  // Regressions (Codex review of PR #3): commented-out evidence was counted.
  it('does not extract blocks inside HTML comments', () => {
    const md = [
      '<!--', // 1
      '```worklog',
      'id: s-commented',
      '```',
      '-->',
      '<!-- ```decision -->', // 6 single-line comment
      '```worklog', // 7
      'id: s-fixture-01',
      '```',
    ].join('\n');
    const { blocks, issues } = extractFencedBlocks(md, 'F.md');
    expect(blocks.map((b) => b.text)).toEqual(['id: s-fixture-01']);
    expect(issues).toEqual([]);
  });

  it('keeps comment markers inside a fence as block content', () => {
    const md = '```worklog\nid: a\n<!-- note\n```\n```decision\nid: D-1\n```';
    const { blocks, issues } = extractFencedBlocks(md, 'F.md');
    expect(blocks.map((b) => b.kind)).toEqual(['worklog', 'decision']);
    expect(issues).toEqual([]);
  });

  it('reports an unterminated HTML comment', () => {
    const md = 'intro\n<!-- draft\n```worklog\nid: a\n```\n';
    const { blocks, issues } = extractFencedBlocks(md, 'F.md');
    expect(blocks).toEqual([]);
    expect(issues).toEqual([
      expect.objectContaining({
        code: 'unterminated-comment',
        line: 2,
        severity: 'error',
      }),
    ]);
  });

  it('can limit extraction to one kind', () => {
    const md = '```worklog\na: 1\n```\n```decision\nb: 2\n```';
    expect(
      extractFencedBlocks(md, 'F.md', ['decision']).blocks.map((b) => b.kind),
    ).toEqual(['decision']);
  });
});

describe('narrative TODOs around malformed markup', () => {
  const rules = (text: string) =>
    checkEvidenceRules(
      {
        sessions: [],
        decisions: [],
        worklogMarkdown: { file: 'AI_WORKLOG.md', text },
      },
      { mode: 'strict', fileExists: () => true },
    ).map((i) => [i.code, i.line]);

  it('still reports a TODO swallowed by an unterminated fence', () => {
    // The open fence hides the `## 2.` heading; the TODO stays in section 1.
    expect(rules('## 1. A\n```\n## 2. B\nTODO: write')).toEqual([['todo', 4]]);
  });

  it('reports a TODO inside an HTML comment in sections 1–8 only', () => {
    expect(
      rules('## 1. A\n<!-- TODO: write -->\n## 9. Log\n<!-- TODO ok -->'),
    ).toEqual([['todo', 2]]);
  });

  it('does not start a section from a heading inside a comment', () => {
    const sections = extractNarrativeSections(
      '## 9. Log\n<!--\n## 2. Old\nTODO\n-->',
    );
    expect(sections.map((s) => s.number)).toEqual([9]);
  });
});

describe('lineOfKey', () => {
  it('finds a top-level key and falls back to the fence line', () => {
    const b = block(
      'id: x\n  promptFile: nested\npromptFile: docs/p.md',
      'worklog',
      20,
    );
    expect(lineOfKey(b, 'id')).toBe(21);
    expect(lineOfKey(b, 'promptFile')).toBe(23);
    expect(lineOfKey(b, 'missing')).toBe(20);
  });
});

describe('extractNarrativeSections', () => {
  it('splits numbered sections and ignores headings inside fences', () => {
    const md = [
      '# AI Worklog', // 1
      '## 1. Overview', // 2
      'text', // 3
      '```markdown', // 4
      '## 9. Not a heading', // 5
      '```', // 6
      '## 2. Tools', // 7
      'more', // 8
      '## Appendix', // 9
      'tail', // 10
    ].join('\n');
    const sections = extractNarrativeSections(md);
    expect(sections.map((s) => [s.number, s.title, s.line])).toEqual([
      [1, 'Overview', 2],
      [2, 'Tools', 7],
    ]);
    expect(sections[0]?.lines).toEqual([
      'text',
      '```markdown',
      '## 9. Not a heading',
      '```',
    ]);
    expect(sections[1]?.lines).toEqual(['more']);
  });
});

describe('checkRequiredFields', () => {
  it('passes a complete worklog record', () => {
    expect(checkRequiredFields(block(''), session())).toEqual([]);
  });

  it('names every missing or blank field, in every mode', () => {
    const issues = checkRequiredFields(block('', 'worklog', 5), {
      ...session(),
      task: '  ',
      outcome: null,
      provenance: undefined,
    });
    expect(issues.map((i) => i.message)).toEqual([
      '`worklog` block is missing required field `task`',
      '`worklog` block is missing required field `outcome`',
      '`worklog` block is missing required field `provenance`',
    ]);
    expect(issues.every((i) => i.severity === 'error' && i.line === 5)).toBe(
      true,
    );
  });

  it('uses the decision field list for decision blocks', () => {
    const issues = checkRequiredFields(block('', 'decision'), {
      id: 'D-1',
      date: 'x',
      title: 't',
    });
    expect(issues.map((i) => i.message)).toEqual([
      '`decision` block is missing required field `decision`',
      '`decision` block is missing required field `reason`',
    ]);
  });

  it('rejects non-mapping values', () => {
    for (const value of [null, 'text', ['id']])
      expect(checkRequiredFields(block(''), value)).toEqual([
        expect.objectContaining({ code: 'missing-field', severity: 'error' }),
      ]);
  });
});

describe('checkEvidenceRules', () => {
  const exists = (path: string) => path === 'docs/prompts/exists.md';

  it('returns nothing for clean evidence', () => {
    const issues = checkEvidenceRules(
      {
        sessions: [
          located(
            session({ promptFile: 'docs/prompts/exists.md' }),
            'id: s-fixture-01',
            'worklog',
          ),
        ],
        decisions: [
          located<DecisionRecord>(
            {
              id: 'D-900',
              date: 'x',
              title: 't',
              decision: 'd',
              reason: 'r',
              evidence: ['s-fixture-01'],
            },
            'id: D-900',
            'decision',
          ),
        ],
      },
      { mode: 'strict', fileExists: exists },
    );
    expect(issues).toEqual([]);
  });

  it('reports duplicate ids as errors even in lenient mode', () => {
    const issues = checkEvidenceRules(
      {
        sessions: [
          located(session(), 'id: s-fixture-01', 'worklog', 3),
          located(session(), 'date: x\nid: s-fixture-01', 'worklog', 30),
        ],
        decisions: [],
      },
      { mode: 'lenient', fileExists: exists },
    );
    expect(issues).toEqual([
      {
        severity: 'error',
        code: 'duplicate-id',
        message:
          'duplicate worklog session id `s-fixture-01` (first at FIXTURE.md:3)',
        file: 'FIXTURE.md',
        line: 32,
      },
    ]);
  });

  it('warns in lenient mode and fails in strict mode on soft rules', () => {
    const input = {
      sessions: [
        located(
          session({ promptFile: 'docs/prompts/missing.md' }),
          'id: s-fixture-01\ntask: TODO describe\npromptFile: docs/prompts/missing.md',
          'worklog',
          10,
        ),
      ],
      decisions: [
        located<DecisionRecord>(
          {
            id: 'D-900',
            date: 'x',
            title: 't',
            decision: 'd',
            reason: 'r',
            evidence: ['s-unknown'],
          },
          'id: D-900\nevidence: [s-unknown]',
          'decision',
          40,
        ),
      ],
      worklogMarkdown: {
        file: 'AI_WORKLOG.md',
        text: '## 1. Overview\nTODO: summary\n## 9. Session log\nTODO later is fine here',
      },
    };
    const summary = (mode: 'lenient' | 'strict') =>
      checkEvidenceRules(input, { mode, fileExists: exists }).map((i) => [
        i.severity,
        i.code,
        i.file,
        i.line,
      ]);

    expect(summary('lenient')).toEqual([
      ['warning', 'todo', 'AI_WORKLOG.md', 2],
      ['warning', 'todo', 'FIXTURE.md', 12],
      ['warning', 'missing-prompt-file', 'FIXTURE.md', 13],
      ['warning', 'unknown-reference', 'FIXTURE.md', 42],
    ]);
    expect(summary('strict').map(([severity]) => severity)).toEqual([
      'error',
      'error',
      'error',
      'error',
    ]);
  });

  it('matches TODO as a word only', () => {
    const issues = checkEvidenceRules(
      {
        sessions: [
          located(session(), 'task: TODOS and todo are fine', 'worklog'),
        ],
        decisions: [],
      },
      { mode: 'strict', fileExists: exists },
    );
    expect(issues).toEqual([]);
  });
});

describe('aggregateSessions', () => {
  it('sums recorded and estimated durations apart, and only tool-reported tokens', () => {
    const result = aggregateSessions([
      session({
        id: 'a',
        durationMin: 30,
        actor: 'codex',
        phase: 'engine',
        model: 'model-b',
        extensions: ['ext-1'],
        aiErrors: ['e1', 'e2'],
        myChanges: ['c1'],
        tokens: { input: 100, output: 50, total: 150, source: 'tool-reported' },
      }),
      session({
        id: 'b',
        durationMin: 15,
        estimated: true,
        actor: 'me',
        phase: 'engine',
        model: 'model-a',
        tokens: { input: 10, output: 5, total: null, source: 'tool-reported' },
      }),
      session({
        id: 'c',
        durationMin: null,
        actor: 'codex',
        phase: 'spec',
        model: 'model-b',
        extensions: ['ext-1', 'ext-0'],
        tokens: { input: 999, output: 999, total: 1998, source: 'unavailable' },
      }),
      session({ id: 'd', actor: 'claude-code', phase: 'qa-checks' }),
    ]);

    expect(result).toEqual({
      sessionCount: 4,
      // b's 15 minutes were estimated afterwards: kept apart from recorded time.
      recordedMinutes: 30,
      unknownDurationCount: 2,
      estimatedDurationCount: 1,
      estimatedMinutes: 15,
      minutesByPhase: { engine: 30 },
      minutesByActor: { codex: 30 },
      sessionsByActor: { codex: 2, me: 1, 'claude-code': 1 },
      aiErrorCount: 2,
      myChangeCount: 1,
      actors: ['claude-code', 'codex', 'me'],
      models: ['model-a', 'model-b'],
      extensions: ['ext-0', 'ext-1'],
      // total is not back-filled from input + output for session b.
      tokens: { reportingSessions: 2, input: 110, output: 55, total: 150 },
    });
  });

  it('handles an empty log', () => {
    const result = aggregateSessions([]);
    expect(result.sessionCount).toBe(0);
    expect(result.recordedMinutes).toBe(0);
    expect(result.actors).toEqual([]);
  });
});
