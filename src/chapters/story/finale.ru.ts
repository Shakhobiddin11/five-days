// The finale recap. Model weeks only, never real durations (D-045).
// The owner approved reason 1 and, on 2026-12-03, reasons 2, 3 and 5 as written.

export interface ReasonEntry {
  n: number;
  text: string;
  approved: boolean;
  proof: string;
  refs: readonly string[];
}

export const REASONS: readonly ReasonEntry[] = [
  {
    n: 1,
    text: 'Я сокращаю объём раньше, чем он съест время на проверку.',
    approved: true,
    proof: 'Ни одна из шести дополнительных идей не вошла в релиз.',
    refs: ['D-038', 'D-043'],
  },
  {
    n: 2,
    text: 'Я ускоряюсь с AI, но не отдаю ему ответственность.',
    approved: true,
    proof:
      'Код писали Codex и Claude Code; задачи, одобрения, выкладку и проверку на телефоне делал я.',
    refs: ['D-008', 's-2026-12-02-11'],
  },
  {
    n: 3,
    text: 'Я не верю отчёту AI на слово — я проверяю поведение.',
    approved: true,
    proof:
      'Ошибку с «Назад» нашло независимое ревью, исправление проверено повторно.',
    refs: ['D-037', 's-2026-12-02-07', 's-2026-12-02-09'],
  },
  {
    n: 5,
    text: 'Я выпускаю с названными рисками, а не наугад.',
    approved: true,
    proof:
      'Перед выпуском — проверка: что измерено, что принято, что не проверено.',
    refs: ['D-044'],
  },
];

export const RECAP = {
  title: 'Пять гранок вашей недели',
  lead: 'Каждая глава оставила след на странице. Вот что собрали вы — и что было у меня.',
  yours: 'Вы',
  mine: 'Я',
  chapters: {
    1: {
      title: 'Обещание',
      yours: (ideas: number) =>
        ideas === 0
          ? 'Только обязательное.'
          : `Обязательное и ещё ${ideas} ${ideas === 1 ? 'идея' : ideas < 5 ? 'идеи' : 'идей'}.`,
      mine: 'Только обязательное.',
    },
    2: {
      title: 'Команда',
      yours: (ai: number, all: number) =>
        ai === all
          ? 'Всю сборку — AI.'
          : ai === 0
            ? 'Всё сами.'
            : `AI — ${ai} из ${all} задач.`,
      mine: 'Всю сборку — AI, ответственность — себе.',
    },
    3: {
      title: 'Ошибка',
      yours: (found: boolean) =>
        found ? 'Нашли ошибку с «Назад».' : 'Ошибку с «Назад» не проверили.',
      mine: 'Ошибку нашло ревью, Codex исправил.',
    },
    4: {
      title: 'Отделка',
      yours: (n: number) => `${n} из 5 слоёв качества.`,
      mine: 'Все пять слоёв.',
    },
    5: {
      title: 'Выпуск',
      yours: (accepted: number) =>
        accepted === 0
          ? 'Выпустили без принятых рисков.'
          : `Выпустили, назвав ${accepted} ${accepted === 1 ? 'риск' : accepted < 5 ? 'риска' : 'рисков'}.`,
      mine: 'Выпустил после проверки.',
    },
  },
  weeks: 'Две модельные недели',
  weeksNote:
    'Это модельные часы симуляции, а не время, которое кто-то потратил. Здесь нет правильного счёта: важно, куда ушли часы.',
  yourWeek: 'Ваша неделя',
  myWeek: 'Моя модельная неделя',
  myWeekRefs: ['D-045'],
  reasonsTitle: 'Почему со мной стоит работать',
  draft: 'черновик — ждёт одобрения',
} as const;
