import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { PublicEvidence, PublicSession } from '../evidence/public';
import { aggregateSessions } from '../evidence/aggregate';
import { Workflow } from '../screens/Workflow';
import { Stack } from '../screens/Stack';
import { ANCHORS, NO_DATA, WF } from './copy.ru';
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

  it('displays the owner estimate from the worklog apart from session totals and model time', () => {
    const data = evidence(sessions);
    data.narrative[0]!.paragraphs = [
      'Оценка автора — около 30 часов.',
      'Часы в симуляции — 25,5.',
    ];
    data.narrative[0]!.items = ['Первый день — по воспоминаниям автора.'];
    const { container } = render(<Workflow evidence={data} />);
    const time = within(container.querySelector('#time')!.closest('section')!);
    expect(time.getByRole('heading', { name: WF.recorded })).toBeTruthy();
    expect(time.getByRole('heading', { name: WF.ownerTime })).toBeTruthy();
    expect(time.getByText('Оценка автора — около 30 часов.')).toBeTruthy();
    expect(time.getByText('Часы в симуляции — 25,5.')).toBeTruthy();
    expect(
      time.getByText('Первый день — по воспоминаниям автора.'),
    ).toBeTruthy();
    expect(time.getByRole('table').textContent).not.toMatch(/30|25,5/);
    expect(data.aggregates.recordedMinutes).toBe(0);
    expect(data.aggregates.estimatedMinutes).toBe(0);
  });

  it('omits the model field from the human participant card only', () => {
    render(<Workflow evidence={evidence(sessions)} />);
    const owner = screen.getByRole('heading', { name: /^Я$/ });
    const codex = screen.getByRole('heading', { name: /^Codex$/ });
    const claude = screen.getByRole('heading', {
      name: /^Claude Code$/,
    });
    expect(within(owner.closest('article')!).queryByText(WF.model)).toBeNull();
    expect(within(owner.closest('article')!).getByText(WF.phases)).toBeTruthy();
    expect(
      within(codex.closest('article')!).getByText(WF.modelUnknown),
    ).toBeTruthy();
    expect(
      within(claude.closest('article')!).getByText('fixture-model'),
    ).toBeTruthy();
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

  it('distinguishes an archived prompt source from a missing prompt', () => {
    const archive = 'docs/prompts/excerpts.md';
    const { container } = render(
      <Workflow
        evidence={evidence([
          session('s-excerpt', {
            key: true,
            promptFile: archive,
            promptFileExists: true,
          }),
          session('s-unavailable', { key: true }),
        ])}
      />,
    );
    const prompts = container.querySelector('#prompts')!.closest('section')!;
    const receipts = Array.from(prompts.querySelectorAll('article'));
    const archived = receipts.find((receipt) =>
      receipt.textContent?.includes('Сессия s-excerpt'),
    )!;
    expect(archived.textContent).toContain(WF.field.promptFile);
    expect(archived.textContent).not.toContain('Полный текст');
    expect(archived.textContent).not.toContain(WF.promptMissing);
    expect(within(archived).getByRole('link', { name: archive })).toBeTruthy();

    const timeline = container.querySelector('#tasks')!.closest('section')!;
    const cards = Array.from(timeline.querySelectorAll('details'));
    const archivedCard = cards.find((card) =>
      card.textContent?.includes('s-excerpt'),
    )!;
    const unavailableCard = cards.find((card) =>
      card.textContent?.includes('s-unavailable'),
    )!;
    expect(archivedCard.textContent).toContain(WF.field.promptFile);
    expect(archivedCard.textContent).not.toContain(WF.promptMissing);
    expect(unavailableCard.textContent).toContain(WF.promptMissing);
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

describe('Timeline disclosure (P7.1)', () => {
  const many = Array.from({ length: 12 }, (_, i) =>
    session(`s-${String(i).padStart(2, '0')}`, {
      aiErrors: i < 10 ? ['e'] : [],
    }),
  );

  it('shows the first eight sessions, then all on request', () => {
    const { container } = render(<Workflow evidence={evidence(many)} />);
    const tasks = container.querySelector('#tasks')!.closest('section')!;
    expect(tasks.querySelectorAll('ol > li')).toHaveLength(8);
    expect(screen.getByText('Показано 8 из 12')).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', { name: 'Показать все 12 сессий' }),
    );
    expect(tasks.querySelectorAll('ol > li')).toHaveLength(12);
    expect(screen.queryByRole('button', { name: /Показать все/ })).toBeNull();
  });

  it('shows every match of a filter, beyond the first eight', () => {
    const { container } = render(<Workflow evidence={evidence(many)} />);
    fireEvent.change(screen.getByLabelText('Тип записи'), {
      target: { value: 'ai-error' },
    });
    const tasks = container.querySelector('#tasks')!.closest('section')!;
    expect(tasks.querySelectorAll('ol > li')).toHaveLength(10);
    expect(screen.getByText('Показано 10 из 12')).toBeTruthy();
  });
});

describe('Workflow overview (P7.1)', () => {
  it('opens with roles, the loop and real counts before the ten items', () => {
    const { container } = render(<Workflow evidence={evidence(sessions)} />);
    const overview = container.querySelector(
      'section[aria-labelledby="overview"]',
    )!;
    expect(overview).not.toBeNull();
    // Overview comes before the first assignment anchor.
    expect(
      overview.compareDocumentPosition(container.querySelector('h2#tools')!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    const roles = within(overview as HTMLElement).getAllByRole('heading', {
      level: 4,
    });
    // Only actors present in the log get a role card.
    expect(roles.map((h) => h.textContent)).toEqual([
      'Я — продукт, координация и приёмка',
      'Claude Code — концепция, спецификация и ревью',
      'Codex — основная реализация',
    ]);
    // The owner's role is stated as a role, and code stays with the AI tools.
    expect(overview.textContent).toContain(
      'Реализацию кода выполняли Codex и Claude Code.',
    );
    expect(overview.textContent).not.toMatch(/нет моих правок/);
    expect(overview.querySelectorAll('ol li').length).toBeGreaterThanOrEqual(5);
    // Fixtures have none of the recorded story sessions: no story is shown.
    expect(overview.querySelectorAll('article')).toHaveLength(0);
  });

  it('shows a story only when every session it retells is in the log', () => {
    const ids = [
      ['s-2026-12-02-07', 'claude-code'],
      ['s-2026-12-02-08', 'codex'],
      ['s-2026-12-02-09', 'claude-code'],
    ] as const;
    const list = ids.map(([id, actor]) =>
      session(id, { actor, commits: id.endsWith('08') ? ['19b53ce'] : [] }),
    );
    const { container } = render(<Workflow evidence={evidence(list)} />);
    const stories = container.querySelectorAll(
      'section[aria-labelledby="overview"] article',
    );
    expect(stories).toHaveLength(1);
    expect(stories[0]!.textContent).toContain('Кнопка «Назад» после релиза');
    expect(stories[0]!.querySelector('footer')!.textContent).toContain(
      'РЕАЛЬНО',
    );
    expect(
      stories[0]!.querySelector('a[href$="/commit/19b53ce"]'),
    ).not.toBeNull();
  });

  it('shows owner entries in Russian beside the original, never as code', () => {
    const owner = session('s-2026-12-02-11', {
      actor: 'me',
      myChanges: ['original owner entry'],
    });
    const { container } = render(<Workflow evidence={evidence([owner])} />);
    const mine = container.querySelector('#my-changes')!.closest('section')!;
    expect(mine.textContent).toContain('Выложил Phase 0 в продакшн');
    expect(mine.textContent).toContain('original owner entry');
    const entriesList = Array.from(mine.querySelectorAll('ul')).at(-1)!;
    expect(entriesList.querySelector('[lang="en"]')?.textContent).toContain(
      'original owner entry',
    );
    // Owner work is named as decisions and checks; code stays with the AI tools.
    expect(mine.textContent).toContain(
      'Реализацию кода выполняли Codex и Claude Code.',
    );
  });

  it('separates the owner who decided from the session that recorded it', () => {
    const list = [
      session('s-2026-12-02-07', {
        actor: 'claude-code',
        myChanges: ['The owner approved the four-item scope.'],
      }),
      session('s-own', {
        actor: 'me',
        task: 'Проверить сайт на телефоне.',
        outcome: 'Владелец проверил экраны вручную.',
      }),
    ];
    const { container } = render(<Workflow evidence={evidence(list)} />);
    const mine = container.querySelector('#my-changes')!.closest('section')!;
    const metas = Array.from(
      mine.querySelectorAll('li > span:first-child'),
    ).map((m) => m.textContent);
    expect(metas).toContain('Я · s-own · моя сессия');
    expect(metas).toContain(
      'Я · s-2026-12-02-07 · запись в сессии Claude Code',
    );
    // A Russian original is shown as recorded and marked Russian, not English.
    const own = Array.from(mine.querySelectorAll('li')).find((li) =>
      li.textContent?.includes('s-own'),
    )!;
    expect(own.textContent).toContain('Проверить сайт на телефоне.');
    expect(own.querySelector('[lang="ru"]')?.textContent).toBe(
      'Владелец проверил экраны вручную.',
    );
    expect(own.textContent).not.toContain('Оригинал');
  });

  it('marks a Russian-original session as Russian, with no "original" row', () => {
    const list = [
      session('s-ru', {
        actor: 'codex',
        task: 'Переработать вход по утверждённому направлению P7.1.',
        outcome: 'Добавили два явно обозначенных пути.',
      }),
    ];
    const { container } = render(<Workflow evidence={evidence(list)} />);
    const card = container.querySelector('#tasks')!.closest('section')!;
    expect(card.querySelector('summary')?.textContent).toContain(
      'Переработать вход по утверждённому направлению P7.1.',
    );
    expect(card.textContent).not.toContain('Оригинал');
    expect(card.querySelector('[lang="en"]')).toBeNull();
    expect(card.querySelector('[lang="ru"]')?.textContent).toContain(
      'Добавили два явно обозначенных пути.',
    );
  });

  it('uses the shared provenance badge for real and measured evidence', () => {
    const list = [
      ['s-2026-12-02-07', 'claude-code'],
      ['s-2026-12-02-08', 'codex'],
      ['s-2026-12-02-09', 'claude-code'],
      ['s-2026-12-02-18', 'claude-code'],
    ].map(([id, actor]) =>
      session(id!, { actor: actor as PublicSession['actor'] }),
    );
    const { container } = render(<Workflow evidence={evidence(list)} />);
    const overview = container.querySelector(
      'section[aria-labelledby="overview"]',
    )!;
    expect(
      overview.querySelector('article [data-provenance="real"]')?.textContent,
    ).toBe('РЕАЛЬНО');
    expect(
      overview.querySelector('dl [data-provenance="measured"]')?.textContent,
    ).toBe('ИЗМЕРЕНО В DOM');
  });

  it('merges spellings of the same model and extension', () => {
    const list = [
      session('s-m1', {
        actor: 'claude-code',
        model: 'Claude Opus 5.5 (claude-opus-5-5)',
        extensions: ['Codex collaboration agent'],
      }),
      session('s-m2', {
        actor: 'claude-code',
        model: 'Claude Opus 5.5',
        extensions: ['Codex collaboration agents'],
      }),
    ];
    const { container } = render(<Workflow evidence={evidence(list)} />);
    const tools = container.querySelector('#tools')!.closest('section')!;
    expect(tools.textContent).toContain('Записанные модели: Claude Opus 5.5.');
    expect(tools.textContent).not.toContain('(claude-opus-5-5)');
    const ext = container.querySelector('#extensions')!.closest('section')!;
    expect(ext.querySelectorAll('li')).toHaveLength(1);
    expect(ext.textContent).toContain('s-m1, s-m2');
  });

  it('shows a Russian session title with the original task beside it', () => {
    const list = [
      session('s-2026-12-02-14', {
        actor: 'claude-code',
        task: 'Review Phase 1 and 2 independently',
      }),
    ];
    const { container } = render(<Workflow evidence={evidence(list)} />);
    const card = container.querySelector('#tasks')!.closest('section')!;
    expect(card.querySelector('summary')?.textContent).toContain(
      'Независимое ревью Phase 1 и 2',
    );
    expect(card.querySelector('[lang="en"]')?.textContent).toBe(
      'Review Phase 1 and 2 independently',
    );
  });

  it('localizes the plan table headers', () => {
    const { container } = render(<Workflow evidence={evidence(sessions)} />);
    const head = container.querySelector('#time')!.closest('section')!;
    expect(
      Array.from(head.querySelectorAll('th')).map((th) => th.textContent),
    ).toEqual(['Этап', 'План, ч']);
    expect(head.querySelector('td')?.textContent).toBe('Каркас');
  });
});

describe('Stack screen', () => {
  it('renders every category, the facts and the not-used section', () => {
    render(<Stack />);
    expect(
      screen.getByRole('heading', { name: 'Сознательно не использовал' }),
    ).toBeTruthy();
    for (const name of [
      'Frontend и архитектура',
      'Состояние и хранение',
      'Безопасность и доказательства',
    ])
      expect(screen.getByRole('heading', { level: 2, name })).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Библиотека маршрутизации' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Backend и база данных — нет' }),
    ).toBeTruthy();
    expect(screen.getAllByText('Вместо этого')).toHaveLength(8);
  });

  it('indexes every group and moves focus to the chosen one', () => {
    render(<Stack />);
    const index = screen.getByRole('navigation', { name: 'Разделы стека' });
    const buttons = within(index).getAllByRole('button');
    expect(buttons).toHaveLength(7);
    fireEvent.click(within(index).getByRole('button', { name: /Хостинг/ }));
    expect(document.activeElement?.id).toBe('stack-hosting');
    fireEvent.click(
      within(index).getByRole('button', { name: 'Сознательно не использовал' }),
    );
    expect(document.activeElement?.id).toBe('stack-not-used');
  });
});

describe('Evidence presentation (P7.2)', () => {
  const retro = session('s-r', {
    actor: 'chatgpt',
    task: 'Разобрать задание.',
    context: 'Ретроспектива владельца о беседе. Точный промпт не предоставлен.',
    verification: [
      '[Пересказ владельца](docs/prompts/r.md#x)',
      '[Ранние записи](AI_WORKLOG.md)',
    ],
  });
  const quoted = session('s-q', {
    actor: 'chatgpt',
    task: 'Подготовить постановку.',
    context: 'Владелец передал оценки.',
    verification: ['[Дословные выдержки и пересказ владельца](docs/q.md)'],
  });
  const timely = session('s-t', {
    context: "The owner's verbatim report in docs/prompts/t.md.",
    verification: ['[Report](docs/p71-owner-recap.md)'],
  });

  const open = (container: HTMLElement, id: string) => {
    const card = [...container.querySelectorAll('details')].find((d) =>
      d.querySelector('summary')!.textContent!.includes(id),
    )!;
    card.open = true;
    return card;
  };

  it('labels retrospective records from their own text, and only those', () => {
    const { container } = render(
      <Workflow evidence={evidence([retro, quoted, timely])} />,
    );
    const tagged = [...container.querySelectorAll('[data-basis]')].map(
      (tag) => tag.closest('summary')!.textContent,
    );
    expect(tagged.some((t) => t!.includes('s-r'))).toBe(true);
    expect(tagged.some((t) => t!.includes('s-q'))).toBe(true);
    // A verbatim, contemporaneous report is not a retrospective, and a file
    // name like "owner-recap" is not a statement about the record.
    expect(tagged.some((t) => t!.includes('s-t'))).toBe(false);
    expect(open(container, 's-r').textContent).toContain(
      'это пересказ, а не стенограмма',
    );
    expect(open(container, 's-q').textContent).toContain(
      'Дословно — только цитаты',
    );
    expect(screen.getByText(/Ретроспективы записаны позже/)).toBeTruthy();
  });

  it('shows a source once, and never links the worklog to itself', () => {
    const { container } = render(<Workflow evidence={evidence([retro])} />);
    const card = open(container, 's-r');
    const sources = [...card.querySelectorAll('a')].filter((a) =>
      a.textContent!.includes('Пересказ владельца'),
    );
    expect(sources).toHaveLength(1);
    // Label printed once: as the link, not again as text before it.
    expect(card.textContent!.split('Пересказ владельца').length - 1).toBe(1);
    expect(card.querySelector('a[href$="/AI_WORKLOG.md"]')).toBeNull();
    expect(card.textContent).toContain('Ранние записи');
  });

  it('presents the owner’s duties with the sessions that record them', () => {
    const { container } = render(<Workflow evidence={evidence(sessions)} />);
    const mine = container.querySelector('#my-changes')!.closest('section')!;
    expect(mine.textContent).toContain(
      'Моя ответственность — постановка задач',
    );
    expect(mine.textContent).toContain('Что входит в мою работу');
    expect(mine.querySelectorAll('ul li strong').length).toBe(5);
    expect(mine.textContent).not.toMatch(/правк[аи] кода/);
  });
});
