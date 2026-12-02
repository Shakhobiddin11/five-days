import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { PublicEvidence, PublicSession } from '../evidence/public';
import { aggregateSessions } from '../evidence/aggregate';
import { Workflow } from '../screens/Workflow';
import { Stack } from '../screens/Stack';
import { ANCHORS, NO_DATA } from './copy.ru';
import { resolveHref } from './Inline';
import { filterSessions, receiptSessions } from './select';

// Synthetic fixtures only — never real worklog evidence.
const session = (
  id: string,
  extra: Partial<PublicSession> = {},
): PublicSession => ({
  id,
  date: '2026-01-01',
  phase: 'engine',
  actor: 'codex',
  task: `task ${id}`,
  outcome: `outcome ${id}`,
  provenance: 'real',
  durationMin: null,
  aiErrors: [],
  myChanges: [],
  verification: [],
  extensions: [],
  commits: [],
  promptFileExists: false,
  ...extra,
});

const sessions = [
  session('s-a', {
    actor: 'claude-code',
    phase: 'spec',
    key: true,
    model: 'fixture-model',
    prompt: 'fixture prompt A',
    context: 'fixture context',
    aiErrors: ['fixture error'],
    extensions: ['fixture MCP'],
  }),
  session('s-b', {
    key: true,
    prompt: 'fixture prompt B',
    promptFile: 'docs/prompts/b.md',
    promptFileExists: true,
    myChanges: ['fixture rewrite'],
    verification: ['fixture tests'],
  }),
  session('s-c', { actor: 'me', phase: 'release' }),
];

const evidence = (list: PublicSession[]): PublicEvidence => ({
  version: 1,
  sessions: list,
  decisions: [],
  aggregates: aggregateSessions(list),
  narrative: [
    {
      number: 2,
      title: 'Time',
      paragraphs: [],
      items: [],
      table: [
        ['Phase', 'Planned, h'],
        ['setup', '2'],
      ],
    },
  ],
  issues: { errors: 0, warnings: 2 },
});

describe('Workflow screen', () => {
  it('has a heading for each of the ten assignment items (SPEC §5.6)', () => {
    const { container } = render(<Workflow evidence={evidence(sessions)} />);
    for (const { id, label } of ANCHORS) {
      const heading = container.querySelector(`h2#${id}`);
      expect(heading, id).not.toBeNull();
      expect(heading?.textContent).toContain(label);
    }
    expect(
      screen.getAllByRole('button', { name: /./ }).length,
    ).toBeGreaterThanOrEqual(10);
  });

  it('shows "нет данных" for unrecorded time and tokens, and planned hours apart', () => {
    const { container } = render(<Workflow evidence={evidence(sessions)} />);
    const time = container.querySelector('#time')!.closest('section')!;
    expect(time.textContent).toContain(NO_DATA);
    expect(within(time as HTMLElement).getByRole('table')).toBeTruthy();
    const tokens = container.querySelector('#tokens')!.closest('section')!;
    expect(tokens.textContent?.toLowerCase()).toContain(NO_DATA);
    expect(tokens.textContent).not.toMatch(/\d{3,}/);
  });

  it('sums only recorded minutes', () => {
    const timed = [
      session('s-x', { durationMin: 90 }),
      session('s-y', { durationMin: null }),
    ];
    const { container } = render(<Workflow evidence={evidence(timed)} />);
    const time = container.querySelector('#time')!.closest('section')!;
    expect(time.textContent).toContain('1 ч 30 мин');
    expect(time.textContent).toContain(
      'Ещё 1 сессия без записанной длительности',
    );
  });

  it('filters the timeline by actor and type', () => {
    render(<Workflow evidence={evidence(sessions)} />);
    expect(screen.getByText('Показано 3 из 3')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Кто'), { target: { value: 'me' } });
    expect(screen.getByText('Показано 1 из 3')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Кто'), {
      target: { value: 'all' },
    });
    fireEvent.change(screen.getByLabelText('Тип записи'), {
      target: { value: 'ai-error' },
    });
    expect(screen.getByText('Показано 1 из 3')).toBeTruthy();
  });

  it('shows counts, receipts and recorded errors and rewrites', () => {
    const { container } = render(<Workflow evidence={evidence(sessions)} />);
    expect(container.textContent).toContain('fixture prompt B');
    expect(
      container.querySelector('#ai-errors')!.closest('section')!.textContent,
    ).toContain('fixture error');
    expect(
      container.querySelector('#my-changes')!.closest('section')!.textContent,
    ).toContain('fixture rewrite');
    expect(container.textContent).toContain('2 поля журнала ещё не заполнены');
  });

  it('still renders every anchor when no evidence was built', () => {
    const { container } = render(<Workflow evidence={null} />);
    expect(container.textContent).toContain('Журнал не был собран');
    for (const { id } of ANCHORS)
      expect(container.querySelector(`h2#${id}`), id).not.toBeNull();
  });
});

describe('Workflow review fixes', () => {
  it('stamps each receipt РЕАЛЬНО with a SPEC header and commit link', () => {
    const withCommit = sessions.map((s) =>
      s.id === 's-b' ? { ...s, durationMin: 55, commits: ['abc1234'] } : s,
    );
    const { container } = render(<Workflow evidence={evidence(withCommit)} />);
    const prompts = container.querySelector('#prompts')!.closest('section')!;
    const receipts = prompts.querySelectorAll('article');
    expect(receipts.length).toBeGreaterThan(0);
    for (const receipt of receipts)
      expect(receipt.querySelector('footer')?.textContent).toContain('РЕАЛЬНО');
    const b = Array.from(receipts).find((r) => r.textContent?.includes('s-b'))!;
    expect(b.querySelector('p')?.textContent).toBe(
      'Сессия s-b · Codex · 55 мин',
    );
    expect(b.querySelector('footer a')?.getAttribute('href')).toMatch(
      /\/commit\/abc1234$/,
    );
  });

  it('shows estimated time apart from recorded time', () => {
    const timed = [
      session('s-x', { durationMin: 30 }),
      session('s-y', { durationMin: 20, estimated: true }),
    ];
    const { container } = render(<Workflow evidence={evidence(timed)} />);
    const time = container.querySelector('#time')!.closest('section')!;
    expect(time.querySelector('ul')?.textContent).toContain('30 мин');
    expect(time.querySelector('ul')?.textContent).not.toContain('50');
    expect(time.textContent).toContain('Ещё 20 мин оценено задним числом');
  });

  it('shows unreported token fields as unknown, not zero', () => {
    const reported = [
      session('s-t', {
        tokens: {
          input: null,
          output: null,
          total: 900,
          source: 'tool-reported',
        },
      }),
    ];
    const { container } = render(<Workflow evidence={evidence(reported)} />);
    const tokens = container.querySelector('#tokens')!.closest('section')!;
    const values = Array.from(tokens.querySelectorAll('dd')).map(
      (d) => d.textContent,
    );
    expect(values).toEqual([NO_DATA, NO_DATA, '900']);
  });
});

describe('workflow selectors', () => {
  it('prefers key sessions with a saved prompt file for receipts', () => {
    const { receipts, others } = receiptSessions(sessions, 1);
    expect(receipts.map((s) => s.id)).toEqual(['s-b']);
    expect(others.map((s) => s.id)).toEqual(['s-a']);
  });

  it('filters by phase', () => {
    expect(
      filterSessions(sessions, {
        actor: 'all',
        phase: 'spec',
        type: 'all',
      }).map((s) => s.id),
    ).toEqual(['s-a']);
  });

  it('turns repository paths into GitHub links and drops other schemes', () => {
    expect(resolveHref('docs/a.md', null)).toMatch(
      /\/blob\/main\/docs\/a\.md$/,
    );
    const ref = 'a'.repeat(40);
    expect(resolveHref('docs/a.md#context', ref)).toMatch(
      /\/blob\/a{40}\/docs\/a\.md#context$/,
    );
    expect(resolveHref('docs/a.md', 'candidate')).toMatch(
      /\/blob\/main\/docs\/a\.md$/,
    );
    expect(resolveHref('https://example.com/x')).toBe('https://example.com/x');
    expect(resolveHref('javascript:alert(1)')).toBeNull();
    expect(resolveHref('http://example.com')).toBeNull();
    expect(resolveHref('../secret')).toBeNull();
    expect(resolveHref('%2e%2e/secret', ref)).toBeNull();
  });
});

describe('Stack screen', () => {
  it('renders every group and the not-used column', () => {
    render(<Stack />);
    expect(
      screen.getByRole('heading', { name: 'Сознательно не использовал' }),
    ).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Backend / БД' })).toBeTruthy();
    expect(screen.getByText('Библиотека маршрутизации')).toBeTruthy();
  });
});
