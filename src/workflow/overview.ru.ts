// «За минуту» — the one-minute overview at the top of AI Workflow (P7.1).
// Every line is a Russian retelling of a recorded worklog session; each step
// names its session so the original is one click away. `display.test.ts`
// checks that every session exists, has the stated actor and, where a commit
// is named, that the session recorded it.
import type { WorklogActor } from '../evidence/types';

export interface Role {
  actor: WorklogActor;
  title: string;
  did: string;
  note?: string;
}

export const ROLES: readonly Role[] = [
  {
    actor: 'me',
    title: 'Я — продукт, координация и приёмка',
    did: 'Участвовал в выборе концепции, принимал итоговые продуктовые решения, ставил задачи, координировал AI-инструменты, проверял и принимал результаты. Выложил первую версию и тестировал сборки вручную.',
    note: 'Реализацию кода выполняли Codex и Claude Code.',
  },
  {
    actor: 'chatgpt',
    title: 'ChatGPT — задание, концепция и опыт посетителя',
    did: 'Разбирал со мной задание MOX и варианты концепции, участвовал в развитии FIVE DAYS. Помогал с продуктовой стратегией, планированием, UX-анализом, творческим направлением и координацией; независимо проверил SPEC.md.',
  },
  {
    actor: 'claude-code',
    title: 'Claude Code — концепция, спецификация и ревью',
    did: 'Предложил и оценил девять концепций, доработал выбранную и написал SPEC.md. Создал «Гранки», независимо проверял изменения Codex, написал DOM-проверки и конвейер журнала.',
  },
  {
    actor: 'codex',
    title: 'Codex — основная реализация',
    did: 'Собрал каркас, движок, превью, пять дней и финал. Проверял изменения Claude Code, интегрировал визуальные и инженерные улучшения и тестировал объединённые сборки.',
  },
];

/**
 * The owner's part of the work, each backed by sessions that record it —
 * the owner's own sessions or an owner entry in an AI session.
 * `display.test.ts` checks every reference against the log.
 */
export interface Duty {
  title: string;
  text: string;
  sessions: readonly string[];
}

export const DUTIES: readonly Duty[] = [
  {
    title: 'Постановка задач',
    text: 'Объём, границы и критерии приёмки для каждой фазы и каждого инструмента.',
    sessions: [
      's-2026-12-02-07',
      's-2026-12-02-12',
      's-2026-12-02-60',
      's-2026-12-04-85',
    ],
  },
  {
    title: 'Продуктовые решения',
    text: 'Выбрал настоящую ошибку для центрального кейса, утвердил «Мою неделю» и «Гранки».',
    sessions: ['s-2026-12-02-53', 's-2026-12-02-57', 's-2026-12-03-72'],
  },
  {
    title: 'Координация AI-инструментов',
    text: 'Передавал результаты ревью между ChatGPT, Claude Code и Codex и разделял между ними зоны ответственности.',
    sessions: [
      's-2026-12-02-04',
      's-2026-12-02-07',
      's-2026-12-02-09',
      's-2026-12-02-60',
      's-2026-12-03-79',
    ],
  },
  {
    title: 'Приёмка результатов',
    text: 'Одобрял исправления и слияния после независимой проверки и CI. При ручной приёмке P7.4 указал на трудный переход между главами. Принял P7.7 после независимой перепроверки Claude Code.',
    sessions: [
      's-2026-12-02-10',
      's-2026-12-02-18',
      's-2026-12-02-22',
      's-2026-12-02-51',
      's-2026-12-03-82',
      's-2026-12-07-107',
    ],
  },
  {
    title: 'Деплой и ручное тестирование',
    text: 'Выложил первую версию и проверил её на телефоне Samsung. Вручную проверил кандидаты P7.3, P7.4 и P7.5.',
    sessions: [
      's-2026-12-02-11',
      's-2026-12-03-79',
      's-2026-12-03-82',
      's-2026-12-04-85',
    ],
  },
];

export interface LoopStep {
  who: string;
  title: string;
  text: string;
}

export const LOOP: readonly LoopStep[] = [
  {
    who: 'Я',
    title: 'Ставлю задачу',
    text: 'Объём, ограничения и критерии приёмки — в промпте и в SPEC.md.',
  },
  {
    who: 'Codex или Claude Code',
    title: 'AI реализует',
    text: 'В отдельной ветке и только в своих файлах.',
  },
  {
    who: 'Другой AI',
    title: 'Независимое ревью',
    text: 'Воспроизвести, измерить, найти ошибки — не доверять отчёту автора.',
  },
  {
    who: 'Автор и ревьюер',
    title: 'Исправление и повторная проверка',
    text: 'Автор исправляет, ревьюер подтверждает тестами и CI.',
  },
  {
    who: 'Я',
    title: 'Решаю',
    text: 'Одобряю слияние, деплою, проверяю на настоящем телефоне.',
  },
];

export interface StoryStep {
  actor: WorklogActor;
  session: string;
  text: string;
  commit?: string;
}

export interface Story {
  id: string;
  kicker: string;
  title: string;
  steps: readonly StoryStep[];
  /** Repository file with the original prompt or brief. */
  source?: { label: string; path: string };
  note?: string;
}

export const STORIES: readonly Story[] = [
  {
    id: 'back',
    kicker: 'Ревью нашло ошибку пользователя',
    title: 'Кнопка «Назад» после релиза',
    steps: [
      {
        actor: 'claude-code',
        session: 's-2026-12-02-07',
        text: 'Независимое ревью PR #1 нашло петлю: после релиза «Назад» возвращала на редирект, а не в День 5.',
      },
      {
        actor: 'me',
        session: 's-2026-12-02-07',
        text: 'Утвердил четыре поправки и передал задание Codex.',
      },
      {
        actor: 'codex',
        session: 's-2026-12-02-08',
        text: 'Воспроизвёл дефект в тестах Chromium и заменил запись истории при релизе.',
        commit: '19b53ce',
      },
      {
        actor: 'claude-code',
        session: 's-2026-12-02-09',
        text: 'Повторная проверка на 916ac13: всё прошло, новых регрессий нет.',
      },
    ],
    source: {
      label: 'Задание на исправления',
      path: 'docs/codex/P0-fixes-prompt.md',
    },
    note: 'Эта же ошибка — центральный кейс Дня 3.',
  },
  {
    id: 'spec',
    kicker: 'Ошибки нашли до кода',
    title: 'Спецификацию проверили до первой строки',
    steps: [
      {
        actor: 'chatgpt',
        session: 's-2026-12-02-04',
        text: 'Независимое ревью SPEC.md нашло пять проблем: например, строгие проверки сборки заблокировали бы первый деплой.',
      },
      {
        actor: 'me',
        session: 's-2026-12-02-04',
        text: 'Проверил поправки, одобрил их и передал Claude Code.',
      },
      {
        actor: 'claude-code',
        session: 's-2026-12-02-05',
        text: 'Внёс 10 поправок: SPEC.md v1.1 и решения D-011…D-020.',
      },
    ],
  },
  {
    id: 'reverse',
    kicker: 'Ревью работает в обе стороны',
    title: 'Codex проверил Claude Code',
    steps: [
      {
        actor: 'codex',
        session: 's-2026-12-02-55',
        text: 'Ревью PR #6 воспроизвело ошибки в журнале: оценочное время смешивалось с фактическим, неполные токены суммировались неверно.',
      },
      {
        actor: 'claude-code',
        session: 's-2026-12-02-56',
        text: 'Исправил все девять замечаний и добавил регрессионные тесты.',
        commit: 'ee3e097',
      },
      {
        actor: 'codex',
        session: 's-2026-12-02-57',
        text: 'Проверил исправления и слил PR #6 после моего одобрения.',
      },
    ],
  },
];

/** A measured result, not a claim — from s-2026-12-02-18. */
export const MEASURED = {
  session: 's-2026-12-02-18',
  value: '832 / 0',
  label:
    'DOM-находки: ожидалось 832 в 288 состояниях — ни одной пропущенной, ни одной лишней',
};

export const OVERVIEW = {
  eyebrow: 'За минуту',
  title: 'Как была устроена работа',
  lead: 'Четыре участника, один цикл и правило: ни один результат AI не принимается без независимой проверки.',
  rolesTitle: 'Кто за что отвечал',
  loopTitle: 'Цикл каждой задачи',
  storiesTitle: 'Ревью находило настоящие ошибки',
  storiesNote:
    'Пересказ журнала на русском. Оригиналы — в карточках сессий в разделе «Задачи для AI».',
  factsTitle: 'По журналу',
  sessionsOf: (n: number) => `сессий: ${n}`,
  ownerEntries: (n: number) => `решений и проверок в журнале: ${n}`,
  unknown:
    'Оценка участия автора, пределы учёта времени и данные о токенах — в разделах 09 и 10.',
  facts: {
    sessions: 'Сессий в журнале',
    reviews: 'Сессий ревью и проверки',
    aiErrors: 'Записанных ошибок AI',
    decisions: 'Решений в DECISIONS.md',
  },
  stages: 'Этапы разработки по фазам',
  details: 'Подробно: десять пунктов задания',
  detailsLead:
    'Всё, что требует задание MOX, с исходными записями. Длинные списки свёрнуты — откройте нужный.',
  step: 'Шаг',
  source: 'Источник',
} as const;
