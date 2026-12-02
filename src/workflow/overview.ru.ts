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
    title: 'Я — направляю проект',
    did: 'Выбираю объём и порядок работ, ставлю задачи, утверждаю исправления и слияния, деплою и проверяю сайт на телефоне.',
    note: 'В журнале нет моих правок кода: код писали Codex и Claude Code.',
  },
  {
    actor: 'chatgpt',
    title: 'ChatGPT — концепция и опыт посетителя',
    did: 'Помог разобрать задание MOX, выбрать концепцию и спланировать работу. Проверил спецификацию, разобрал скриншоты и помог подготовить P7.1 и план приёмки.',
  },
  {
    actor: 'claude-code',
    title: 'Claude Code — спецификация и ревью',
    did: 'Предложил концепцию и написал SPEC.md, независимо проверял PR Codex, написал DOM-проверки и конвейер этого журнала.',
  },
  {
    actor: 'codex',
    title: 'Codex — основная реализация',
    did: 'Собрал приложение по спецификации: каркас, движок, превью, пять дней и финал; проверял PR Claude Code и сливал одобренные изменения.',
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
    'Время сессий и расход токенов не записывались — подробно в разделах 09 и 10.',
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
