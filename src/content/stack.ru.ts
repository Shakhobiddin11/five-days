// SPEC §3.10, regrouped for P7.1 at the owner's request. Every package named
// here must exist in package.json and every AI tool or extension must appear
// in AI_WORKLOG.md: `stack.test.ts` checks both, so this page cannot drift
// from what the project really uses.

export interface StackItem {
  name: string;
  /** What it contributes to this site. */
  does: string;
  /** Why this and not something else. */
  why: string;
  /** npm packages this item stands for (checked against package.json). */
  packages?: readonly string[];
  /** Exact text that must appear in AI_WORKLOG.md (checked by tests). */
  worklog?: readonly string[];
}

export interface StackGroup {
  id: string;
  title: string;
  /** One line a reviewer can read instead of the whole group. */
  summary: string;
  items: readonly StackItem[];
}

export interface NotUsedItem {
  name: string;
  why: string;
  /** What does the job instead. */
  instead: string;
}

export const STACK_TITLE = 'Стек';
export const STACK_LEAD =
  'Из чего собран этот сайт и почему именно так. Список проверяется автотестами по package.json и журналу работы — здесь нет ничего, чего нет в репозитории.';

/** Checked against package.json and vercel.json by `stack.test.ts`. */
export const STACK_FACTS: readonly { value: string; label: string }[] = [
  { value: '0', label: 'серверов и баз данных' },
  { value: '5', label: 'пакетов в браузере' },
  { value: '0', label: 'запросов к чужим доменам — запрещено CSP' },
  { value: '0', label: 'обращений к LLM во время работы сайта' },
];

export const STACK_LABELS = {
  facts: 'Архитектура в цифрах',
  why: 'Почему',
  packages: 'Пакеты',
  worklog: 'В журнале',
  instead: 'Вместо этого',
  details: (n: number) =>
    `Подробнее: ${n} ${n === 1 ? 'инструмент' : n < 5 ? 'инструмента' : 'инструментов'}`,
} as const;

export const NOT_USED_TITLE = 'Сознательно не использовал';
export const NOT_USED_LEAD =
  'Ограничение — тоже инженерное решение. Каждый пункт ниже сделал бы сайт тяжелее, дороже или менее надёжным, не добавив ни одного доказательства.';

export const STACK: readonly StackGroup[] = [
  {
    id: 'frontend',
    title: 'Frontend и архитектура',
    summary:
      'Статическое одностраничное приложение: React, строгий TypeScript и Vite — без фреймворков поверх.',
    items: [
      {
        name: 'React 19',
        does: 'Экраны, превью и финал — компоненты на одном дереве.',
        why: 'Знакомая рецензентам модель и всё нужное для состояния прохождения без внешних библиотек.',
        packages: ['react', 'react-dom'],
      },
      {
        name: 'TypeScript 6 (strict)',
        does: 'Типы для сценария, движка симуляции и журнала.',
        why: 'noUncheckedIndexedAccess ловит пропуски данных ещё до запуска — важно для правил баланса.',
        packages: ['typescript'],
      },
      {
        name: 'Vite 8',
        does: 'Dev-сервер и статическая сборка; import.meta.glob подключает собранный журнал.',
        why: 'Быстрая сборка и чистый статический результат для любого хостинга.',
        packages: ['vite'],
      },
      {
        name: 'Собственный hash-роутер',
        does: 'Шесть маршрутов: вступление, дни, релиз, финал, AI Workflow и стек.',
        why: 'Около 80 строк вместо библиотеки; hash-ссылки не ломаются на статическом хостинге.',
      },
      {
        name: 'CSS Modules и CSS-переменные',
        does: 'Токены бумаги, чернил и сигнала в одном файле; стили изолированы по экранам.',
        why: 'Без CSS-фреймворка и стилей во время работы — строгий CSP запрещает inline-стили.',
      },
      {
        name: 'Onest и JetBrains Mono (Fontsource)',
        does: 'Шрифты редакционного журнала: гротеск и моноширинный для меток.',
        why: 'Лежат локально, только латиница и кириллица — ни одного запроса к чужим серверам.',
        packages: ['@fontsource-variable/onest', '@fontsource/jetbrains-mono'],
      },
    ],
  },
  {
    id: 'state',
    title: 'Состояние и хранение',
    summary:
      'Одно прохождение — одна ссылка. Серверу нечего хранить, поэтому сервера нет.',
    items: [
      {
        name: 'useReducer и контекст',
        does: 'Детерминированный движок: одно действие посетителя — один переход состояния.',
        why: 'Одного прохождения хватает встроенных средств React; отдельная библиотека добавила бы слой без пользы.',
      },
      {
        name: 'Прохождение в URL',
        does: 'Решения кодируются в ссылку: её можно отправить, и финал откроется таким же.',
        why: 'Делиться результатом можно без аккаунтов, cookie и базы данных.',
      },
      {
        name: 'Zod 4',
        does: 'Проверяет ссылку прохождения, сценарий и блоки журнала по одной схеме.',
        why: 'Повреждённая ссылка не ломает сайт: прохождение начинается заново с понятным сообщением.',
        packages: ['zod'],
      },
      {
        name: 'Backend и база данных — нет',
        does: 'Сайт целиком статический: состояние в ссылке, журнал собирается при сборке.',
        why: 'Нет пользовательских данных — значит, нет сервера, который нужно защищать и оплачивать.',
      },
    ],
  },
  {
    id: 'quality',
    title: 'Тесты и качество',
    summary:
      'Каждый PR проходит типы, линтер, модульные и браузерные тесты; качество превью измеряется в настоящем DOM.',
    items: [
      {
        name: 'Vitest, jsdom и Testing Library',
        does: 'Модульные тесты движка, баланса, ссылок, парсера журнала и экранов.',
        why: 'Vitest построен на Vite: тот же инструментарий, что и у сборки, без отдельного компилятора.',
        packages: ['vitest', 'jsdom', '@testing-library/react'],
      },
      {
        name: 'Playwright (Chromium 1280 и 375 px)',
        does: 'Сквозной путь, кнопка «Назад», отсутствие горизонтальной прокрутки и размер касаний.',
        why: 'Проверяет то, что видит посетитель на компьютере и телефоне, а не только код.',
        packages: ['@playwright/test'],
      },
      {
        name: 'ESLint с jsx-a11y и react-hooks, Prettier',
        does: 'Доступность и правила хуков проверяются до ревью.',
        why: 'Ревью тратится на смысл, а не на формат и очевидные ошибки.',
        packages: [
          'eslint',
          'typescript-eslint',
          'eslint-plugin-jsx-a11y',
          'eslint-plugin-react-hooks',
          'prettier',
        ],
      },
      {
        name: 'Собственные DOM-проверки превью',
        does: 'Переполнение, контраст, имена, alt и размер касаний — пять измерений в настоящем DOM.',
        why: 'Результат измеряется, а не предсказывается — и не зависит от сторонних сервисов.',
      },
      {
        name: 'GitHub Actions',
        does: 'Запускает все проверки на каждый PR и отдельно — строгую проверку перед сдачей.',
        why: 'Одинаковый результат для Codex, Claude Code и меня — без «у меня работает».',
      },
    ],
  },
  {
    id: 'ai',
    title: 'AI-инструменты и процесс',
    summary:
      'Три AI-инструмента с разными ролями и обязательным независимым ревью; подробности — в разделе AI Workflow.',
    items: [
      {
        name: 'Claude Code — Claude Opus 5.5',
        does: 'Концепция, спецификация, независимое ревью, DOM-проверки и парсер журнала.',
        why: 'Отдельный от основного исполнителя инструмент: спецификацию и ревью делает не тот, кто пишет основной код.',
        worklog: ['Claude Opus 5.5 (claude-opus-5-5)'],
      },
      {
        name: 'Codex — gpt-6.2-sol',
        does: 'Основная реализация по SPEC.md: каркас, движок, превью, дни и финал.',
        why: 'Работает по готовой спецификации и отчитывается фактическими проверками; его PR проверяет другой инструмент.',
        worklog: ['gpt-6.2-sol'],
      },
      {
        name: 'ChatGPT',
        does: 'Разбор задания MOX, концепция, ревью спецификации, анализ опыта и план приёмки.',
        why: 'Связал требования задания с решениями по продукту и независимыми проверками. Модель в журнале не записана.',
        worklog: ['actor: chatgpt'],
      },
      {
        name: 'MCP приложения Codex',
        does: 'Текущая сводка сессии Codex между шагами.',
        why: 'Длинные задачи не теряют контекст между шагами.',
        worklog: ['Codex app MCP (running summary)'],
      },
      {
        name: 'Агенты Codex',
        does: 'Параллельная работа над движком и превью.',
        why: 'Раздельное владение файлами — параллельно, но без конфликтов.',
        worklog: ['Codex collaboration agents'],
      },
      {
        name: 'Скилл Computer Use',
        does: 'Попытка проверить интерфейс в браузере во время исправлений Phase 0.',
        why: 'Проверка глазами, а не только тестами.',
        worklog: ['Computer Use skill (browser verification attempt)'],
      },
      {
        name: 'Скилл Sites',
        does: 'Использован в локальном рабочем процессе Codex при сборке каркаса.',
        why: 'Записан в журнале Phase 0 как часть процесса Codex.',
        worklog: ['Sites skill (local workflow)'],
      },
      {
        name: 'Инструмент расхода сессии в Claude desktop',
        does: 'Показал размер контекстного окна.',
        why: 'Это не расход токенов, поэтому токены в журнале не записаны, а не придуманы.',
        worklog: [
          'Claude desktop app: session usage tool (to read the context-window size)',
        ],
      },
    ],
  },
  {
    id: 'hosting',
    title: 'Хостинг и деплой',
    summary: 'Статика на Vercel; код, ревью и CI — на GitHub.',
    items: [
      {
        name: 'Vercel',
        does: 'Бесплатный статический хостинг с заголовками безопасности из vercel.json.',
        why: 'Публичная ссылка без настройки серверов; заголовки лежат в репозитории рядом с кодом.',
      },
      {
        name: 'GitHub',
        does: 'Репозиторий, PR для ревью между Codex и Claude Code, журнал и CI.',
        why: 'Вся история решений проверяема: коммиты, ревью и журнал в одном месте.',
      },
    ],
  },
  {
    id: 'security',
    title: 'Безопасность и доказательства',
    summary:
      'Строгий CSP, проверка на ключи и журнал, который собирается и проверяется так же строго, как код.',
    items: [
      {
        name: 'Content-Security-Policy',
        does: 'Скрипты, стили, шрифты и запросы — только со своего домена; встраивание запрещено.',
        why: 'Сайт без сторонних скриптов и трекеров: защищать нечего, кроме самого сайта.',
      },
      {
        name: 'scan:secrets',
        does: 'Ищет ключи и токены в файлах репозитория.',
        why: 'CI падает, если ключ попал в код, — до того, как он попадёт в публичный репозиторий.',
      },
      {
        name: 'Конвейер журнала: yaml и tsx',
        does: 'Разбирает AI_WORKLOG.md и DECISIONS.md при сборке с точными номерами строк.',
        why: 'Страница AI Workflow строится из журнала, а не пишется заново — расхождение невозможно. В браузер парсер не попадает.',
        packages: ['yaml', 'tsx'],
      },
      {
        name: 'validate:submission',
        does: 'Перед сдачей проверяет журнал в строгом режиме: поля, ссылки на промпты, реальные утверждения сценария.',
        why: 'Каждое «РЕАЛЬНО» на сайте должно ссылаться на запись в журнале.',
      },
    ],
  },
];

export const NOT_USED: readonly NotUsedItem[] = [
  {
    name: 'LLM во время работы сайта',
    why: 'Тексты и последствия детерминированы; нет ключей в браузере, задержек и платы за запросы.',
    instead:
      'Сценарий и последствия — типизированные данные, проверенные тестами.',
  },
  {
    name: 'Backend',
    why: 'Нечего хранить на сервере: всё состояние прохождения помещается в ссылку.',
    instead: 'Прохождение в URL.',
  },
  {
    name: 'База данных',
    why: 'Нет пользовательских данных; журнал и сценарий — файлы в репозитории.',
    instead: 'Файлы в репозитории, собранные при сборке.',
  },
  {
    name: 'Аналитика',
    why: 'Нет трекинга и баннера cookie; CSP запрещает сторонние запросы.',
    instead: 'Браузерные тесты и ручная проверка на телефоне.',
  },
  {
    name: '3D / WebGL',
    why: 'Не помогает показать процесс работы и тяжело для слабых телефонов.',
    instead: 'Редакционная типографика и самособирающееся превью.',
  },
  {
    name: 'Библиотека состояния',
    why: 'useReducer, контекст и URL покрывают одно прохождение без лишнего слоя.',
    instead: 'useReducer и контекст.',
  },
  {
    name: 'CMS',
    why: 'Контент — типизированные TS-модули, их проверяют компилятор и тесты.',
    instead: 'TypeScript-модули с текстами.',
  },
  {
    name: 'Библиотека маршрутизации',
    why: 'Шесть hash-маршрутов: собственный роутер короче и не ломает статический хостинг.',
    instead: 'Собственный hash-роутер.',
  },
];
