// P7.3 prototype copy: the opening and Chapter 1 «Обещание».
// Every claim about the real project names its record: a worklog session
// (s-…) or a decision (D-…). `story.test.ts` checks that each one exists.
// Narrative chapters are not a calendar; the real chronology is stated
// separately in each chapter's ending.
import type { FeatureId } from '../engine/types';

export const OPENING = {
  byline: 'Шахобиддин Олимжонов · AI-first Developer',
  context: 'Ответ на открытое тестовое задание MOX Creative Studio',
  lines: [
    'MOX попросила показать, почему со мной стоит работать.',
    'Можно было прислать список причин.',
    'Я предлагаю вам неделю на моём месте.',
  ],
  lead: 'За пять коротких глав вы соберёте этот самый сайт: решите, что в него войдёт, кому поручить работу, что проверить и когда выпускать. После каждой главы я покажу, как поступил на самом деле, со ссылками на журнал разработки.',
  demoCaption:
    'Ваш продукт — уменьшенная копия сайта, который вы сейчас читаете. Он перестраивается от каждого вашего решения.',
  replay: 'Собрать ещё раз',
  how: [
    {
      n: '1',
      title: 'Решаете',
      text: 'Нажимаете на требования, идеи и задачи.',
    },
    { n: '2', title: 'Видите', text: 'Страница и часы меняются сразу.' },
    {
      n: '3',
      title: 'Сравниваете',
      text: 'В конце главы — мой настоящий выбор.',
    },
  ],
  start: 'Начать неделю',
  resume: 'Продолжить с первой главы',
  recruiter: 'Сразу к разбору проекта',
  honesty:
    'Главы — повествование, а не точный календарь. Часы в симуляции — модель; реальные события отмечены знаком РЕАЛЬНО.',
} as const;

export const CHAPTER_ONE = {
  kicker: 'Глава 1 из 5',
  title: 'Обещание',
  lines: [
    'Прежде чем строить, нужно решить, что вы обещаете.',
    'Бриф MOX уже на столе. В нём то, без чего сайт не примут.',
  ],
  open: 'Открыть бриф',
  skip: 'Пропустить заставку',
} as const;

export interface Requirement {
  feature: FeatureId;
  /** Paraphrase of a MOX requirement (SPEC §0), or the author's own. */
  ask: string;
  source: 'mox' | 'own';
  becomes: string;
}

// MOX requirements are paraphrased, not quoted (SPEC §15.8).
export const REQUIREMENTS: readonly Requirement[] = [
  {
    feature: 'core',
    ask: 'Работающий сайт по публичной ссылке — на телефоне и компьютере',
    source: 'mox',
    becomes: 'Каркас и публикация',
  },
  {
    feature: 'journey',
    ask: 'Действия посетителя меняют результат',
    source: 'mox',
    becomes: 'Сценарий пяти глав',
  },
  {
    feature: 'comparison',
    ask: 'Видны хотя бы три причины работать со мной',
    source: 'mox',
    becomes: 'Финал: ваша неделя и моя',
  },
  {
    feature: 'workflow',
    ask: 'Раздел AI Workflow о том, как работал AI',
    source: 'mox',
    becomes: 'Раздел AI Workflow',
  },
  {
    feature: 'stack',
    ask: 'Раздел «Стек» о технологиях',
    source: 'mox',
    becomes: 'Раздел «Стек»',
  },
  {
    feature: 'share',
    ask: 'Итогом недели можно поделиться по ссылке',
    source: 'own',
    becomes: 'Ссылка на результат',
  },
];

export const BRIEF = {
  title: 'Бриф: что обязательно',
  explain:
    'Каждое требование превращается в часть страницы. Нажмите на требование — увидите, где оно появится и сколько времени займёт.',
  sourceMox: 'MOX',
  sourceOwn: 'моё',
  addAll: 'Добавить все сразу',
  doneTitle: (hours: string, left: string) =>
    `Обязательное — ${hours}. На всё остальное остаётся ${left}.`,
  next: 'Дальше: что сделает сайт эффектнее',
} as const;

/** What each idea would bring — the temptation, in one line. */
export const TEMPTATIONS: Partial<Record<FeatureId, string>> = {
  chat: 'Посетитель задаёт вопросы о проекте прямо на сайте.',
  scene3d: 'Объёмная сцена встречает посетителя на главной.',
  darkTheme: 'Переключатель для тех, кто читает вечером.',
  english: 'Кнопка EN для англоязычного рекрутера.',
  sound: 'Короткие звуки на переходах между главами.',
  onboarding: 'Анимированное знакомство перед первой главой.',
};

export const IDEAS = {
  title: 'Идеи, которые просятся в релиз',
  explain:
    'Они сделают сайт эффектнее. Добавляйте и убирайте их — страница и линейка часов покажут цену. Любое решение можно отменить.',
  confirm: 'Утвердить план',
  inPlan: 'В плане · убрать',
  outOfPlan: 'Добавить',
} as const;

export const RULER = {
  label: 'Часы недели',
  yours: 'Ваш план',
  mine: 'Мой план',
  budget: 'бюджет 30 ч',
  byHand: (used: string) => `${used} вручную`,
  withAi: (h: string) => `с AI ≈ ${h}`,
  over: (h: string) => `не помещается ${h}`,
} as const;

export const PROOF = {
  title: 'Конец первой главы',
  yours: 'Ваш план',
  fits: (used: string) => `Вручную ${used} из 30 — помещается.`,
  overflows: (used: string, over: string) =>
    `Вручную ${used} из 30: ${over} не помещаются. Завтра придётся решить, что поручить AI.`,
  ideas: (n: number) =>
    n === 0
      ? 'Ни одной дополнительной идеи.'
      : `Дополнительных идей: ${n} из 6.`,
  reveal: 'Показать, как решил я',
  mineTitle: 'Я не взял ни одной из шести идей',
  mine: [
    {
      text: 'AI-чату нужны сервер и ключ API, а задание запрещает секреты в клиенте. Поэтому сайт статический, без языковой модели во время работы.',
      refs: ['D-006', 'D-038'],
    },
    {
      text: 'Английская версия отложена: первая версия только на русском.',
      refs: ['D-009', 'D-041'],
    },
    {
      text: '3D, тёмная тема, звук и отдельное знакомство живут только в симуляции. Вы видели их на макете, но в настоящий сайт они не вошли.',
      refs: ['D-016', 'D-039', 'D-040', 'D-042', 'D-043'],
    },
  ],
  modelWeek:
    'В моей модельной неделе из 25,5 ч на сборку ушло 8 ч, а 17,5 ч — на ревью и качество.',
  modelWeekRefs: ['D-045'],
  same: 'Вы решили так же.',
  different: (n: number) =>
    n === 1
      ? 'Вы взяли одну идею. Это не ошибка — следующие главы покажут, во что она обойдётся.'
      : `Вы взяли ${n} ${n < 5 ? 'идеи' : 'идей'}. Это не ошибка — следующие главы покажут, во что они обойдутся.`,
  compare: 'Сравнить страницы',
  yourPage: 'Ваша',
  myPage: 'Моя',
  reason: 'Причина работать со мной № 1',
  reasonText: 'Я сокращаю объём раньше, чем он съест время на проверку.',
  chronology:
    'На самом деле это решалось не «в понедельник»: состав релиза зафиксирован 2 декабря 2026 года в сессиях s-2026-12-02-01…05 и решениях D-038…D-043.',
  chronologyRefs: [
    's-2026-12-02-01',
    's-2026-12-02-02',
    's-2026-12-02-05',
    'D-038',
    'D-043',
  ],
  sources: 'Источник',
} as const;

export const NEXT = {
  kicker: 'Глава 2 из 5',
  title: 'Команда',
  text: 'У вас три AI-помощника. Каждый ускорит работу — и каждый может ошибиться.',
  continue: 'Продолжить в текущей версии',
  note: 'Прототип охватывает вступление и первую главу. Вторая глава откроется в текущей версии с вашим планом.',
  restart: 'Пройти главу заново',
} as const;

export const JOURNAL = {
  title: 'Журнал недели',
  empty: 'Здесь появятся ваши решения.',
  added: (title: string, h: string) => `добавлено «${title}» · +${h}`,
  removed: (title: string, h: string) => `убрано «${title}» · −${h}`,
} as const;
