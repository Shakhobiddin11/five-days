// SPEC §3.10. Every package named here must exist in package.json and every
// AI tool or extension must appear in AI_WORKLOG.md: `stack.test.ts` checks
// both, so this page cannot drift from what the project really uses.

export interface StackItem {
  name: string;
  /** One line: why this and not something else. */
  why: string;
  /** npm packages this item stands for (checked against package.json). */
  packages?: readonly string[];
  /** Exact text that must appear in AI_WORKLOG.md (checked by tests). */
  worklog?: readonly string[];
}

export interface StackGroup {
  id: string;
  title: string;
  items: readonly StackItem[];
}

export const STACK_TITLE = 'Стек';
export const STACK_LEAD =
  'Что реально стоит в репозитории и почему. Список сверяется с package.json и журналом автотестами в CI.';
export const NOT_USED_TITLE = 'Сознательно не использовал';

export const STACK: readonly StackGroup[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    items: [
      {
        name: 'React 19',
        why: 'Компоненты и состояние прохождения на useReducer и контексте — без внешних библиотек.',
        packages: ['react', 'react-dom'],
      },
      {
        name: 'TypeScript 6 (strict)',
        why: 'Сценарий, движок и журнал описаны типами; noUncheckedIndexedAccess ловит пропуски данных.',
        packages: ['typescript'],
      },
      {
        name: 'Vite 8',
        why: 'Быстрый dev-сервер и статическая сборка; import.meta.glob подключает собранный журнал.',
        packages: ['vite'],
      },
      {
        name: 'CSS Modules и CSS-переменные',
        why: 'Токены бумаги, чернил и сигнала в одном файле; без CSS-фреймворка и рантайм-стилей.',
      },
      {
        name: 'Onest и JetBrains Mono (Fontsource)',
        why: 'Шрифты лежат локально, только латиница и кириллица: строгий CSP без внешних запросов.',
        packages: ['@fontsource-variable/onest', '@fontsource/jetbrains-mono'],
      },
    ],
  },
  {
    id: 'libraries',
    title: 'Библиотеки',
    items: [
      {
        name: 'Zod 4',
        why: 'Одна схема проверяет сценарий в тестах и блоки журнала при сборке.',
        packages: ['zod'],
      },
      {
        name: 'yaml',
        why: 'Разбирает блоки AI_WORKLOG.md и DECISIONS.md с точными номерами строк; только при сборке.',
        packages: ['yaml'],
      },
      {
        name: 'tsx',
        why: 'Запускает TypeScript-скрипты сборки журнала, проверки секретов и финальной валидации.',
        packages: ['tsx'],
      },
    ],
  },
  {
    id: 'quality',
    title: 'Тесты и качество',
    items: [
      {
        name: 'Vitest, jsdom и Testing Library',
        why: 'Модульные тесты движка, баланса, URL, парсера журнала и экранов.',
        packages: ['vitest', 'jsdom', '@testing-library/react'],
      },
      {
        name: 'Playwright (Chromium 1280 и 375 px)',
        why: 'Сквозной путь, кнопка «Назад», отсутствие горизонтальной прокрутки и размер касаний.',
        packages: ['@playwright/test'],
      },
      {
        name: 'ESLint с jsx-a11y и react-hooks, Prettier',
        why: 'Доступность и правила хуков проверяются до ревью, формат не обсуждается.',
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
        why: 'Переполнение, контраст, имена и размер касаний измеряются в настоящем DOM, а не предсказываются.',
      },
      {
        name: 'scan:secrets и validate:submission',
        why: 'CI падает на ключах в репозитории; перед сдачей журнал проверяется в строгом режиме.',
      },
      {
        name: 'GitHub Actions',
        why: 'Каждый PR проходит типы, линтер, тесты, сборку и браузерные сценарии.',
      },
    ],
  },
  {
    id: 'ai',
    title: 'AI-модели и среды',
    items: [
      {
        name: 'Claude Code — Claude Opus 5.5',
        why: 'Концепция, спецификация, независимое ревью, DOM-проверки и парсер журнала.',
        worklog: ['Claude Opus 5.5 (claude-opus-5-5)'],
      },
      {
        name: 'Codex — gpt-6.2-sol',
        why: 'Основная реализация по SPEC.md: каркас, движок, превью и экраны дней.',
        worklog: ['gpt-6.2-sol'],
      },
      {
        name: 'ChatGPT',
        why: 'Независимое ревью спецификации до начала реализации. Модель в журнале не записана.',
        worklog: ['actor: chatgpt'],
      },
    ],
  },
  {
    id: 'extensions',
    title: 'MCP / плагины / скиллы',
    items: [
      {
        name: 'Codex app MCP',
        why: 'Ведёт текущую сводку сессии Codex между шагами.',
        worklog: ['Codex app MCP (running summary)'],
      },
      {
        name: 'Агенты Codex',
        why: 'Параллельная работа над движком и превью с раздельным владением файлами.',
        worklog: ['Codex collaboration agents'],
      },
      {
        name: 'Computer Use skill',
        why: 'Попытка проверить интерфейс в браузере во время исправлений Phase 0.',
        worklog: ['Computer Use skill (browser verification attempt)'],
      },
      {
        name: 'Sites skill',
        why: 'Использован в локальном рабочем процессе Codex при сборке каркаса (Phase 0).',
        worklog: ['Sites skill (local workflow)'],
      },
      {
        name: 'Инструмент использования сессии в Claude desktop',
        why: 'Показал размер контекстного окна; это не расход токенов, поэтому токены не записаны.',
        worklog: [
          'Claude desktop app: session usage tool (to read the context-window size)',
        ],
      },
    ],
  },
  {
    id: 'hosting',
    title: 'Хостинг',
    items: [
      {
        name: 'Vercel',
        why: 'Бесплатный статический хостинг с заголовками безопасности (CSP) из vercel.json.',
      },
      {
        name: 'GitHub',
        why: 'Репозиторий, PR для ревью между Codex и Claude Code, журнал и CI.',
      },
    ],
  },
  {
    id: 'backend',
    title: 'Backend / БД',
    items: [
      {
        name: 'Нет',
        why: 'Сайт статический: прохождение хранится в URL, журнал собирается при сборке.',
      },
    ],
  },
];

export const NOT_USED: readonly StackItem[] = [
  {
    name: 'LLM во время работы сайта',
    why: 'Тексты и последствия детерминированы; нет ключей в браузере, задержек и платы за запросы.',
  },
  {
    name: 'Backend',
    why: 'Нечего хранить на сервере: всё состояние прохождения помещается в ссылку.',
  },
  {
    name: 'База данных',
    why: 'Нет пользовательских данных; журнал и сценарий — файлы в репозитории.',
  },
  {
    name: 'Аналитика',
    why: 'Нет трекинга и баннера cookie; CSP запрещает сторонние запросы.',
  },
  {
    name: '3D / WebGL',
    why: 'Не помогает показать процесс работы и тяжело для слабых телефонов.',
  },
  {
    name: 'Библиотека состояния',
    why: 'useReducer, контекст и URL покрывают одно прохождение без лишнего слоя.',
  },
  {
    name: 'CMS',
    why: 'Контент — типизированные TS-модули, их проверяют компилятор и тесты.',
  },
  {
    name: 'Библиотека маршрутизации',
    why: 'Шесть hash-маршрутов: собственный роутер короче и не ломает статический хостинг.',
  },
];
