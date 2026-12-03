// Chapter 1 «Обещание». Every claim about the real project names its
// record; `one.test.ts` checks that each record exists and says so.
import type { FeatureId } from '../../engine/types';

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
  situation: {
    now: 'На столе бриф MOX. В нём то, без чего работу не примут.',
    stakes:
      'Каждое требование — это часть страницы и часы работы. Часы здесь модельные: условная цена решения.',
    goal: 'Перенесите требования из брифа на страницу.',
  },
  hint: 'Начните с первой строки — она станет основой сайта.',
  sourceMox: 'MOX',
  sourceOwn: 'моё',
  addAll: 'Перенести все сразу',
  placed: (name: string, h: string) =>
    `«${name}» на странице · ${h}. Посмотрите, где этот блок появился.`,
  done: (used: string, left: string) =>
    `Обязательное стоит ${used}. На всё остальное остаётся ${left}.`,
  next: 'Дальше: идеи, которые просятся в релиз',
  note: (h: string) => `+${h} · требование`,
} as const;

export const IDEAS = {
  situation: {
    now: 'Обязательное на месте. Теперь — соблазны.',
    stakes:
      'Идеи делают сайт эффектнее. Но каждый час на них — час, которого не хватит на проверку в следующих главах.',
    goal: 'Решите, какие идеи взять. Не брать ничего — тоже решение.',
  },
  inPlan: 'В плане · убрать',
  outOfPlan: 'Добавить',
  added: (name: string, h: string, used: string) =>
    `«${name}» добавлено: +${h}. Вручную план — ${used} из 30 ч.`,
  removed: (name: string, h: string, used: string) =>
    `«${name}» убрано: −${h}. Вручную план — ${used} из 30 ч.`,
  over: (over: string) =>
    ` Вручную ${over} уже не помещаются — во второй главе часть работы можно отдать AI, но её придётся проверять.`,
  confirm: 'Утвердить план',
  note: (h: string) => `+${h} · идея`,
  aiMarker: (h: string) => `с AI ≈ ${h}`,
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

export const PROOF = {
  title: 'Конец первой главы',
  yours: 'Ваш план',
  mine: 'Мой план',
  fits: (used: string) => `Вручную ${used} из 30 — помещается.`,
  overflows: (used: string, over: string) =>
    `Вручную ${used} из 30: ${over} не помещаются. Во второй главе придётся решить, что поручить AI.`,
  ideas: (n: number) =>
    n === 0
      ? 'Ни одной дополнительной идеи.'
      : `Дополнительных идей: ${n} из 6.`,
  reveal: 'Показать, как решил я',
  compare: 'Сравнить страницы',
  yourPage: 'Ваша',
  myPage: 'Моя',
  real: {
    title: 'Я не взял ни одной из шести идей',
    points: [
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
    model: {
      text: 'В моей модельной неделе из 25,5 ч на сборку ушло 8 ч, а 17,5 ч — на ревью и качество.',
      refs: ['D-045'],
    },
    same: 'Вы решили так же: всё время осталось на работу и проверку.',
    different: (n: number) =>
      n === 1
        ? 'Вы взяли одну идею. Это не ошибка — следующие главы покажут, во что она обойдётся.'
        : `Вы взяли ${n} ${n < 5 ? 'идеи' : 'идей'}. Это не ошибка — следующие главы покажут, во что они обойдутся.`,
    // Approved by the owner on 2026-12-03.
    reason: 'Я сокращаю объём раньше, чем он съест время на проверку.',
    chronology:
      'На самом деле это решалось не «в понедельник»: состав релиза зафиксирован 2 декабря 2026 года в сессиях s-2026-12-02-01…05 и решениях D-038…D-043.',
  },
  realRefs: [
    's-2026-12-02-01',
    's-2026-12-02-02',
    's-2026-12-02-05',
    'D-038',
    'D-043',
  ],
} as const;

export const NEXT_ONE = {
  title: 'Команда',
  text: 'План готов, но его ещё нужно построить. У вас три AI-помощника — кому что поручить?',
  go: 'К второй главе',
} as const;
