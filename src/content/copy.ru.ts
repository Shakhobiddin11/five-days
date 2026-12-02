// Keep the specification's draft copy; only typographic spaces are normalized.
const typography = (text: string) =>
  text
    .replace(/(^|\s)([А-Яа-яЁё]{1,2})\s+/gu, '$1$2\u00a0')
    .replace(/(\d) (ч|дней)(?=[\s.,]|$)/gu, '$1\u00a0$2');

export const COPY = {
  wordmark: 'ПЯТЬ ДНЕЙ',
  shortWordmark: '5Д',
  menu: 'Меню',
  closeMenu: 'Закрыть меню',
  journey: 'Путь',
  workflow: 'AI Workflow',
  stack: 'Стек',
  github: 'GitHub',
  worklog: 'AI_WORKLOG.md',
  preview: 'Превью',
  skipToMain: 'К содержимому',
  daySlate: (day: number) => `ДЕНЬ ${day} / 5`,
  date: '02.12.2026 · ТЗ получено',
  headline: typography('Пять дней, чтобы создать продукт'),
  lead: typography(
    'У меня было 5 дней и 30 рабочих часов, чтобы сделать этот сайт. Теперь они у тебя.',
  ),
  brief: typography(
    'Задача: сделать интерактивный сайт о себе. Показать подход к продукту, работе с AI и качеству — через действия, а не обещания.',
  ),
  honesty: typography(
    'Часы и последствия — модель. Промпты, ошибки и решения — настоящие.',
  ),
  start: 'Начать неделю',
  watch: 'Смотреть мою неделю',
  dayTitles: [
    typography('День 1. Что войдёт в релиз?'),
    typography('День 2. Кто это делает?'),
    typography('День 3. Что AI сделал на самом деле?'),
    typography('День 4. Остаток часов — на качество'),
    typography('День 5. Проверка перед релизом'),
  ],
  mechanics: 'Механика появится в следующих фазах',
  next: 'Следующий день →',
  ship: 'Выпустить',
  release: 'Релиз.',
  workflowTitle: typography(
    'Режиссёрская версия: как AI делал этот сайт — и где ошибался',
  ),
  inProgress: 'Раздел в работе',
} as const;
