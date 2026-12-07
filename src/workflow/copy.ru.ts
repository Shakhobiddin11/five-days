import type { WorklogActor, WorklogPhase } from '../evidence/types';

export const ACTOR_LABEL: Record<WorklogActor, string> = {
  me: 'Я',
  chatgpt: 'ChatGPT',
  codex: 'Codex',
  'claude-code': 'Claude Code',
};
/** Display order: people first, then tools in the order they joined. */
export const ACTOR_ORDER: readonly WorklogActor[] = [
  'me',
  'chatgpt',
  'claude-code',
  'codex',
];

export const PHASE_LABEL: Record<WorklogPhase, string> = {
  concept: 'Концепция',
  spec: 'Спецификация',
  setup: 'Каркас',
  content: 'Контент',
  engine: 'Движок',
  preview: 'Превью',
  screens: 'Экраны',
  'qa-checks': 'Проверки качества',
  evidence: 'Журнал',
  polish: 'Полировка',
  testing: 'Тестирование',
  release: 'Релиз',
};

export const NO_DATA = 'нет данных';

/** The ten assignment items (SPEC §5.6), in the order of the page. */
export const ANCHORS = [
  { id: 'tools', label: 'Инструменты и модели' },
  { id: 'extensions', label: 'Плагины, коннекторы, MCP и скиллы' },
  { id: 'tasks', label: 'Задачи для AI' },
  { id: 'context', label: 'Контекст и постановка' },
  { id: 'prompts', label: 'Ключевые промпты' },
  { id: 'verification', label: 'Как проверял' },
  { id: 'ai-errors', label: 'Где AI ошибался' },
  { id: 'my-changes', label: 'Что я сделал сам' },
  { id: 'time', label: 'Время по этапам' },
  { id: 'tokens', label: 'Токены' },
] as const;
export type AnchorId = (typeof ANCHORS)[number]['id'];

export const WF = {
  lead: 'Четыре участника: я и три AI-инструмента. Журнал связывает их задачи, проверки и исправления.',
  provenance:
    'Источники — AI_WORKLOG.md и DECISIONS.md. Длительность и расход токенов, которых нет в журнале, обозначены как «нет данных».',
  sourceNote:
    'В архиве отмечены дословные цитаты, переводы и ретроспективные пересказы. Для ссылок на источники нужен доступ к указанной версии репозитория.',
  original: 'Оригинал:',
  recordedAs: 'В журнале:',
  originalLanguage:
    'Записи приводятся дословно из журнала, на языке оригинала.',
  ownSessions: (n: number) => `Мои сессии в журнале (${n})`,
  myChangesRecorded:
    'Мои решения и проверки, записанные в сессиях AI-инструментов: решал я, запись вёл инструмент этой сессии.',
  ownerMeta: (id: string, recordedBy: string | null) =>
    recordedBy
      ? `Я · ${id} · запись в сессии ${recordedBy}`
      : `Я · ${id} · моя сессия`,
  modelsSummary: (models: readonly string[]) =>
    models.length
      ? `Записанные модели: ${models.join(', ')}. Модель ChatGPT и часть моделей Codex в журнале не указаны — они не угадываются.`
      : 'Модели в журнале не записаны.',
  splitFold: 'Как делили работу — по фазам',
  myChangesNote:
    'Моя ответственность — постановка задач, продуктовые решения, координация AI-инструментов, приёмка результатов, деплой и ручное тестирование. Реализацию кода выполняли Codex и Claude Code.',
  dutiesTitle: 'Что входит в мою работу',
  dutiesNote:
    'Каждый пункт подтверждён записями журнала — откройте сессию в разделе «Задачи для AI».',
  dutySessions: (ids: readonly string[]) => `Сессии: ${ids.join(', ')}`,
  retroTag: 'Ретроспектива',
  basis: (quotes: boolean) =>
    quotes
      ? 'Записано позже по рассказу владельца. Дословно — только цитаты, отмеченные в источнике; остальное — пересказ.'
      : 'Записано позже по рассказу владельца: это пересказ, а не стенограмма беседы.',
  timelineOrder:
    'Сессии идут в порядке записи в журнал. Ретроспективы записаны позже событий, которые описывают, поэтому стоят ниже них: точное время этих бесед не сохранилось.',
  hidden: (n: number) =>
    `${n} ${plural(n, 'поле журнала ещё не заполнено', 'поля журнала ещё не заполнены', 'полей журнала ещё не заполнено')} владельцем — они скрыты, а не дописаны.`,
  missing:
    'Журнал не был собран для этой версии сайта. Откройте AI_WORKLOG.md в репозитории.',
  openWorklog: 'Открыть AI_WORKLOG.md',
  contents: 'Десять пунктов задания',
  whoDid: 'Кто что делал',
  sessionsCount: (n: number) =>
    `${n} ${plural(n, 'сессия', 'сессии', 'сессий')}`,
  phases: 'Этапы',
  model: 'Модель',
  modelUnknown: 'модель не записана',
  usedIn: 'Где использовалось',
  noExtensions: 'Расширения в журнале не записаны.',
  timeline: 'Журнал сессий',
  filterActor: 'Кто',
  filterPhase: 'Этап',
  filterType: 'Тип записи',
  all: 'Все',
  types: {
    all: 'Все',
    prompt: 'С промптом',
    'ai-error': 'С ошибкой AI',
    'my-fix': 'С моим решением',
  },
  shown: (n: number, total: number) => `Показано ${n} из ${total}`,
  emptyFilter: 'Под эти фильтры записей нет.',
  showAll: (n: number) =>
    `Показать все ${n} ${plural(n, 'сессию', 'сессии', 'сессий')}`,
  field: {
    task: 'Задача',
    taskOriginal: 'Оригинал',
    context: 'Контекст',
    prompt: 'Промпт',
    promptFile: 'Источник постановки',
    outcome: 'Результат',
    aiErrors: 'Ошибки AI',
    myChanges: 'Мои решения',
    basis: 'Основа записи',
    verification: 'Проверка',
    extensions: 'Расширения',
    commits: 'Коммиты',
    duration: 'Длительность',
    tokens: 'Токены',
  },
  contextPractice:
    'Общий контекст реализации включал SPEC.md, DECISIONS.md, журнал и отчёты в docs/. В отдельных заданиях владелец указывал проверяемый коммит, границы правок и критерии приёмки.',
  contextBySession: (n: number) => `Контекст по сессиям (${n})`,
  receipts: 'Квитанции',
  keyPrompts: 'Ключевые промпты из журнала',
  otherKey: (n: number) =>
    `Ещё ${n} ${plural(n, 'ключевая сессия', 'ключевые сессии', 'ключевых сессий')}`,
  promptMissing: 'текст промпта не сохранён',
  verificationAll: (n: number) => `Все проверки по сессиям (${n})`,
  aiErrorsList: (n: number) => `Записанные ошибки AI (${n})`,
  myChangesList: (n: number) => `Мои решения и проверки в журнале (${n})`,
  noneRecorded: 'В журнале пока нет записей.',
  recorded: 'Записанная длительность сессий',
  recordedNone: (n: number) =>
    `Фактическая длительность не записана ни для одной из ${n} ${plural(n, 'сессии', 'сессий', 'сессий')} — ${NO_DATA}. Оценки задним числом не подставляются.`,
  recordedPartial: (n: number) =>
    `Ещё ${n} ${plural(n, 'сессия', 'сессии', 'сессий')} без записанной длительности в сумму не вошли.`,
  estimatedApart: (minutes: string, n: number) =>
    `Ещё ${minutes} оценено задним числом в ${n} ${plural(n, 'сессии', 'сессиях', 'сессиях')} — это оценка, и в фактическое время она не входит.`,
  estimatedMark: 'оценка',
  receiptSession: 'Сессия',
  receiptNoTime: 'время не записано',
  commit: 'Коммит',
  ownerTime: 'Ретроспективная оценка участия автора',
  planned: 'План из AI_WORKLOG.md §2',
  plannedNote:
    'Эти часы относятся к первоначальному плану. Оценка участия автора приведена отдельно.',
  tokensNone: (n: number) =>
    `Нет данных: ни один инструмент не сообщил расход токенов ни в одной из ${n} ${plural(n, 'сессии', 'сессий', 'сессий')}. Размер контекстного окна — не расход, и в токены не пересчитывается.`,
  tokensSome: (reporting: number, total: number) =>
    `Сумма только по ${reporting} из ${total} сессий, где инструмент сам сообщил число. Поле, которое не сообщил ни один инструмент, — нет данных, а не ноль.`,
  tokenInput: 'Вход',
  tokenOutput: 'Выход',
  tokenTotal: 'Всего',
  next: 'Что улучшил бы дальше',
} as const;

export function plural(n: number, one: string, few: string, many: string) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function formatMinutes(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} мин`;
  return m === 0 ? `${h} ч` : `${h} ч ${m} мин`;
}
