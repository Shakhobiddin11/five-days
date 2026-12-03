// Chapter titles and openings. Chapters are narrative, not a calendar.
// Chapters 3 and 5 belong to Codex (docs/p73/CREATIVE-SPEC.md §7); their
// lines here are placeholders Codex may replace.
export const CHAPTER_TITLES = {
  1: {
    title: 'Обещание',
    lines: [
      'Прежде чем строить, нужно решить, что вы обещаете.',
      'Бриф MOX уже на столе. В нём то, без чего сайт не примут.',
    ],
    cta: 'Открыть бриф',
    question: 'Что войдёт в релиз?',
  },
  2: {
    title: 'Команда',
    lines: [
      'План готов. Теперь его кто-то должен построить.',
      'У вас три AI-помощника. Каждый ускорит работу — и каждый может ошибиться.',
    ],
    cta: 'Собрать команду',
    question: 'Кто что делает?',
  },
  3: {
    title: 'Ошибка',
    lines: [
      'Сайт собран, и всё как будто работает.',
      'Проверьте один обычный переход глазами посетителя.',
    ],
    cta: 'Посмотреть, что случилось',
    question: 'Что нужно проверить?',
  },
  4: {
    title: 'Отделка',
    lines: [
      'Работает — ещё не значит хорошо.',
      'Остаток часов решит, каким сайт увидят люди.',
    ],
    cta: 'Взяться за отделку',
    question: 'На что потратить остаток?',
  },
  5: {
    title: 'Выпуск',
    lines: [
      'Пора показать сайт людям.',
      'Сначала проверка, потом решение: выпускать или нет.',
    ],
    cta: 'Подготовить выпуск',
    question: 'Можно ли выпускать?',
  },
} as const;

export type ChapterNumber = keyof typeof CHAPTER_TITLES;
