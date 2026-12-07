// Display layer for the AI Workflow page (P7.1). The worklog stays the source
// of truth and keeps its original wording; this module only adds Russian
// summaries next to it and merges spellings of the same verified identity.
// `display.test.ts` checks every entry against the real AI_WORKLOG.md, so a
// summary cannot silently drift from the record it translates.
import type { PublicSession } from '../evidence/public';

/**
 * Same model, recorded two ways. Both spellings are Claude Code sessions on
 * claude-opus-5-5 (s-2026-12-02-56 records the short name for the same
 * session family). Nothing else is merged.
 */
export const MODEL_ALIAS: Readonly<Record<string, string>> = {
  'Claude Opus 5.5 (claude-opus-5-5)': 'Claude Opus 5.5',
};

/** Same extension, singular and plural in different sessions. */
export const EXTENSION_ALIAS: Readonly<Record<string, string>> = {
  'Codex collaboration agent': 'Codex collaboration agents',
};

export const displayModel = (name: string) => MODEL_ALIAS[name] ?? name;
export const displayExtension = (name: string) => EXTENSION_ALIAS[name] ?? name;

export function uniqueModels(sessions: readonly PublicSession[]) {
  return Array.from(
    new Set(sessions.flatMap((s) => (s.model ? [displayModel(s.model)] : []))),
  );
}

/** Russian description for each extension as it was recorded. */
export const EXTENSION_RU: Readonly<Record<string, string>> = {
  'Codex app MCP (running summary)':
    'MCP приложения Codex: вёл текущую сводку сессии между шагами.',
  'Codex collaboration agents':
    'Агенты Codex: параллельная работа над движком и превью с раздельным владением файлами.',
  'Computer Use skill (browser verification attempt)':
    'Скилл Computer Use: попытка проверить интерфейс в браузере во время исправлений Phase 0.',
  'Sites skill (local workflow)':
    'Скилл Sites: использован в локальном рабочем процессе Codex при сборке каркаса.',
  'Claude desktop app: session usage tool (to read the context-window size)':
    'Инструмент расхода сессии в Claude desktop: показал только размер контекстного окна, поэтому токены не записаны.',
};

/** Russian title for each session task. The original stays one click away. */
export const SESSION_TITLE_RU: Readonly<Record<string, string>> = {
  's-2026-12-02-01':
    'Разбор задания MOX глазами нанимающего: 8–10 концепций, оценка, выбор одной и план работы с AI',
  's-2026-12-02-02':
    'Критическая доработка концепции: путь, экраны, механики, визуал, превью, журнал, MVP и план на 30 часов',
  's-2026-12-02-03':
    'Самодостаточная спецификация SPEC.md для Codex; первые записи DECISIONS.md и журнала',
  's-2026-12-02-04':
    'Независимое ревью SPEC.md v1.0, DECISIONS.md и журнала до начала реализации',
  's-2026-12-02-05':
    '10 поправок по ревью в SPEC.md (v1.1), решения D-011…D-020 и промпт Phase 0 для Codex',
  's-2026-12-02-06':
    'Phase 0: каркас приложения и отчёт о фактических проверках',
  's-2026-12-02-07': 'Независимое ревью Phase 0 (PR #1 на 0055f5f)',
  's-2026-12-02-08':
    'Четыре одобренные поправки Claude Code к Phase 0 в том же PR',
  's-2026-12-02-09': 'Независимая проверка четырёх поправок на 916ac13',
  's-2026-12-02-10':
    'Сводка доказательств Phase 0 и закрытие одобренного PR после проверки CI',
  's-2026-12-02-11':
    'Деплой Phase 0 и ручная проверка экранов на телефоне Samsung (Android)',
  's-2026-12-02-12':
    'Phase 1: типизированный сценарий, детерминированная симуляция и прохождение в URL',
  's-2026-12-02-13':
    'Самособирающееся превью для разработки и проверка адаптивных рамок',
  's-2026-12-02-14': 'Независимое ревью Phase 1 и 2',
  's-2026-12-02-15': 'Одобренные поправки по ревью Phase 1 и 2',
  's-2026-12-02-16': 'Пять DOM-проверок и ядро парсера журнала (PR #3)',
  's-2026-12-02-17':
    'Ревью PR #3 и подтверждение исправленного контракта переполнения',
  's-2026-12-02-18': 'Совместная проверка обоих PR по контракту DOM и превью',
  's-2026-12-02-19':
    'Слияние одобренных Phase 1–2 и параллельной работы по проверкам — по порядку',
  's-2026-12-02-20':
    'Боевое прохождение, живое превью, мобильная шторка, Дни 1 и 2',
  's-2026-12-02-21': 'Играбельные Дни 3–5 и подключение DOM-проверок',
  's-2026-12-02-22': 'Независимое ревью PR #4',
  's-2026-12-02-23': 'Слияние одобренного PR #4 и обновление PR #5 от main',
  's-2026-12-02-50': 'Phase 5 — релиз и финал — в отдельной ветке от PR #4',
  's-2026-12-02-51': 'Независимое ревью PR #5',
  's-2026-12-02-52': 'Проверка CI и слияние одобренного PR #5',
  's-2026-12-02-53':
    'Настоящий центральный кейс, черновик «Моей недели» и дополнение журнала',
  's-2026-12-02-54': 'P6: конвейер YAML и Zod, экраны журнала',
  's-2026-12-02-55': 'Независимое ревью PR #6 вместе с финалом Phase 5',
  's-2026-12-02-56': 'Исправление девяти замечаний ревью PR #6',
  's-2026-12-02-57': 'Проверка и слияние одобренного PR #6',
  's-2026-12-02-58': 'Итоговая неделя и кандидат на приёмку P7',
};

const CYRILLIC = /[А-Яа-яЁё]/g;
const LATIN = /[A-Za-z]/g;

/**
 * Language of a recorded text, for `lang` and for deciding whether it needs a
 * Russian summary. Russian records keep technical names (PR, Chromium), so the
 * majority script decides, not the presence of a Latin word.
 */
export function textLang(text: string): 'ru' | 'en' {
  const cyrillic = text.match(CYRILLIC)?.length ?? 0;
  const latin = text.match(LATIN)?.length ?? 0;
  return cyrillic > 0 && cyrillic >= latin ? 'ru' : 'en';
}

/** An English task needs a Russian summary; a Russian one is shown as is. */
export const needsTitle = (s: Pick<PublicSession, 'task'>) =>
  textLang(s.task) === 'en';

export const sessionTitle = (s: PublicSession) =>
  SESSION_TITLE_RU[s.id] ?? s.task;

/**
 * Russian, first person, for the owner's own entries (`myChanges`), in the
 * order they are recorded. Every one is a decision, approval, deployment or
 * manual check — none is a code change, and the page says so.
 */
export const OWNER_ENTRY_RU: Readonly<Record<string, readonly string[]>> = {
  's-2026-12-02-04': ['Проверил поправки, одобрил их и передал Claude Code.'],
  's-2026-12-02-07': [
    'Утвердил объём из четырёх поправок и передал Codex задание на исправления от Claude Code.',
  ],
  's-2026-12-02-09': [
    'Передал вердикт Claude Code и одобрил закрытие реализации Phase 0.',
  ],
  's-2026-12-02-10': [
    'Разрешил слияние после локальной и серверной проверки документации.',
  ],
  's-2026-12-02-11': [
    'Выложил Phase 0 в продакшн и вручную проверил экраны на телефоне.',
  ],
  's-2026-12-02-12': [
    'Передал утверждённый объём работ и отдельно подтвердил деплой Phase 0.',
  ],
  's-2026-12-02-18': ['Одобрил оба PR после независимой совместной проверки.'],
  's-2026-12-02-22': ['Разрешил слить PR #4 и обновить PR #5 от main.'],
  's-2026-12-02-51': [
    'Разрешил вывести PR #5 из черновика и слить его после проверки CI.',
  ],
  's-2026-12-02-53': [
    'Выбрал для центрального кейса настоящую ошибку из PR #1 — с кнопкой «Назад».',
  ],
  's-2026-12-02-57': [
    'Утвердил прогноз «Моей недели» на 25,5 часа и разрешил слить PR #6 при выполнении условий.',
  ],
};

/**
 * Russian version of an owner entry, or undefined when the entry is already
 * Russian (it is then shown as recorded) or has no verified translation.
 */
export function ownerEntry(session: PublicSession, index: number) {
  const text = session.myChanges[index];
  if (text === undefined || textLang(text) === 'ru') return undefined;
  const ru = OWNER_ENTRY_RU[session.id];
  return ru && ru.length === session.myChanges.length ? ru[index] : undefined;
}

/**
 * How a record was made, read from the record itself. A record written after
 * the fact from the owner's account says so in its context or in the label of
 * a source ("Ретроспектива…", "пересказ…"); verbatim quotes are named the same
 * way. Nothing is guessed: a record that does not say it is retrospective is
 * shown as recorded at the time. Future records are labelled automatically.
 */
export interface EvidenceBasis {
  retrospective: boolean;
  quotes: boolean;
}

const RETROSPECTIVE = /ретроспектив|retrospective|пересказ/i;
const QUOTES = /дословн|verbatim|выдержк/i;
// Only the visible label of a source counts, not its file path.
const LINK_LABELS = /\[([^\]]+)\]\([^)\s]+\)/g;

export function evidenceBasis(session: {
  context?: string | null;
  verification: readonly string[];
}): EvidenceBasis {
  const labels = session.verification.flatMap((v) =>
    v.match(LINK_LABELS) ? [...v.matchAll(LINK_LABELS)].map((m) => m[1]!) : [v],
  );
  const said = [session.context ?? '', ...labels].join('\n');
  return {
    retrospective: RETROSPECTIVE.test(said),
    quotes: RETROSPECTIVE.test(said) && QUOTES.test(said),
  };
}

/** Worklog §2 plan table: Russian headers and stage names. */
const PLAN_CELL_RU: Readonly<Record<string, string>> = {
  Phase: 'Этап',
  'Planned, h': 'План, ч',
  'Actual, h': 'Факт, ч',
  'concept + spec': 'Концепция и спецификация',
  setup: 'Каркас',
  'content + engine': 'Контент и движок',
  preview: 'Превью',
  'screens (days 1–2)': 'Экраны (дни 1–2)',
  'days 3–5 + QA checks': 'Дни 3–5 и проверки качества',
  'release + finale': 'Релиз и финал',
  'evidence + workflow + stack': 'Журнал, Workflow и стек',
  'polish + testing + release': 'Полировка, тесты и релиз',
  'Нет данных': 'нет данных',
};
export const planCell = (cell: string) => PLAN_CELL_RU[cell] ?? cell;
