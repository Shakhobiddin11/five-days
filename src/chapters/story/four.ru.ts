// Chapter 4 «Отделка». Real claims name their records (four.test.ts).
import { LAYERS } from '../../content/scenario.ru';
import { executorFor } from '../../engine/selectors';
import type { LayerId, PreviewBlockId, RunState } from '../../engine/types';

export interface LayerStory {
  /** What it is, in plain words. */
  what: string;
  /** What to look at in the before/after. */
  look: string;
  /** What a visitor meets if it is skipped. */
  without: string;
  block: PreviewBlockId;
}

export const LAYER_STORY: Record<LayerId, LayerStory> = {
  design: {
    what: 'Единые шрифты, отступы и цвета на всех блоках.',
    look: 'Без слоя блоки как будто из разных сайтов, со слоем — одна система шрифтов и отступов.',
    without: 'Сайт выглядит как черновик, даже если всё работает.',
    block: 'hero',
  },
  motion: {
    what: 'Блоки появляются плавно, и видно, что изменилось.',
    look: 'Нажмите «Показать изменение» ниже: где новая строка заметнее? «Проиграть» повторит появление блоков в макете.',
    without: 'Изменения происходят рывком, и их легко не заметить.',
    block: 'hero',
  },
  mobile: {
    what: 'Сетка перестраивается под узкий экран телефона.',
    look: 'Без слоя карточки шире экрана телефона: их край уходит за правую границу. Со слоем они встают в колонку. Проверить переполнение можно в пятой главе.',
    without: 'На телефоне широкая сетка может потребовать прокрутки вбок.',
    block: 'journey',
  },
  a11y: {
    what: 'Читаемый контраст и заметный фокус для тех, кто ходит клавиатурой.',
    look: 'Сравните серую подпись в макетах и посчитанный ниже контраст.',
    without: 'Тусклые подписи на светлом фоне легко пропустить.',
    block: 'hero',
  },
  tests: {
    what: 'Автоматические проверки основных сценариев после каждого изменения.',
    look: 'Нажмите «Внести изменение» ниже: без слоя ошибку находит посетитель, со слоем — проверка до выпуска.',
    without:
      'Изменение может сломать знакомый сценарий и остаться незамеченным до релиза.',
    block: 'footer',
  },
};

export const POLISH = {
  title: 'Работает — но ещё не продукт',
  situation: {
    now: 'Сайт делает то, что обещано в брифе. Выглядит он пока как черновик.',
    stakes:
      'У отделки пять слоёв. Часть меняет страницу, часть помогает её проверять. На каждый уйдут модельные часы.',
    goal: 'Посмотрите, что меняет каждый слой, и решите, на что потратить оставшееся время.',
  },
  pick: 'Показать разницу',
  showing: 'Сравнение',
  howLabel: 'Как решать',
  how: [
    'Нажмите на слой — откроется сравнение «без слоя / со слоем». Это только просмотр.',
    'Отметьте «В релиз», если слой стоит своих часов. Только эта отметка меняет ваш сайт и тратит часы.',
    'Утвердите отделку. Можно и без слоёв — последствия покажет пятая глава.',
  ],
  demoNote:
    'Это демонстрация: сравнение ничего не меняет. Релиз меняет только отметка «В релиз».',
  /** Column heads over the layer list: looking and deciding are two acts. */
  colLook: 'Слой — нажмите, чтобы сравнить',
  colDecide: 'Решение',
  inspect: 'Сравнить',
  inspecting: 'На сравнении',
  short: (h: string) => `не хватает ${h}`,
  addAll: (n: number, h: string) =>
    n === 5 ? `Добавить все слои · ${h}` : `Добавить остальные ${n} · ${h}`,
  addAllShort: (need: string, left: string) =>
    `Все слои сразу — ${need}, свободно ${left}: выберите важные.`,
  addedAll: (n: number, h: string) =>
    `Добавлено слоёв: ${n}, −${h}. Каждый можно убрать отдельно.`,
  undoAll: 'Отменить',
  next: (title: string) => `Дальше: «${title}» →`,
  toConfirm: 'Все слои просмотрены — к утверждению ↓',
  undone: (h: string) => `Отменено: слои убраны, +${h} свободно.`,
  look: 'Смотрите',
  release: 'В вашем релизе',
  releaseNone: 'пока ни одного слоя',
  current: 'ваш релиз',
  stamp: 'В релизе',
  inRelease: 'В релизе',
  toRelease: (h: string) => `В релиз · ${h}`,
  total: (n: number, h: string) => `Слоёв в релизе: ${n} из 5 · свободно ${h}`,
  add: (h: string) => `Добавить · ${h}`,
  remove: 'Убрать',
  added: (title: string, h: string) => `«${title}» в релизе: −${h}.`,
  removed: (title: string, h: string) => `«${title}» убран: +${h} свободно.`,
  cannot: (title: string, h: string, hasLayers: boolean) =>
    `«${title}» стоит ${h} — столько уже не осталось. ${hasLayers ? 'Уберите другой слой, если этот важнее.' : 'Можно продолжить без слоёв.'}`,
  left: (h: string) => `Свободно ${h}.`,
  before: 'Без слоя',
  after: 'Со слоем',
  wipe: 'Граница до и после',
  switch: 'Показать страницу',
  edge: 'шире экрана →',
  replay: 'Проиграть',
  confirm: 'Утвердить отделку',
  without: 'Без него',
} as const;

export const PROOF_FOUR = {
  title: 'Конец четвёртой главы',
  yours: (n: number) => `Слоёв в вашем релизе: ${n} из 5.`,
  reveal: 'Показать, как было у меня',
  real: {
    title: 'Все пять слоёв — в настоящем сайте',
    points: [
      {
        text: 'У самого сайта есть дизайн, моушн, мобильная версия, доступность и автотесты.',
        refs: ['D-044'],
      },
      {
        text: 'Claude Code проверил 288 состояний симуляции: 832 ожидаемые находки на месте, ни одной пропущенной и ни одной лишней.',
        refs: ['s-2026-12-02-18'],
      },
    ],
    model: {
      text: 'В моей модельной неделе на качество ушло 14 ч — больше, чем на сборку (8 ч).',
      refs: ['D-045'],
    },
    all: 'Вы тоже взяли все пять слоёв.',
    visual:
      'Часть отделки осталась за рамками. В пятой главе можно проверить остальные условия выпуска.',
    risks: (names: string) =>
      `За рамками остались ${names}. Возможные последствия этих пропусков попадут в проверку перед выпуском.`,
    chronology:
      'Пять слоёв описаны в решении D-044 от 2 декабря 2026 года; сверка 832 находок — сессия s-2026-12-02-18.',
  },
} as const;

export function polishPrevious(state: RunState): string {
  if (executorFor(state, 'journey') === 'self')
    return 'Путь вы собрали сами. Ошибка с «Назад» осталась примером из проекта.';
  if (state.featuredReview === 'found')
    return 'Вы нашли и закрыли ошибку с «Назад».';
  if (state.featuredReview === 'skipped')
    return 'Вы пропустили проверку ошибки с «Назад» в своём плане.';
  return 'Ревью позади. Пора решить, что улучшить перед выпуском.';
}

export function polishVerdict(selected: readonly LayerId[]): string {
  const missing = LAYERS.filter((layer) => !selected.includes(layer.id));
  if (missing.length === 0) return PROOF_FOUR.real.all;
  const checked = missing.filter((layer) => layer.missingFinding);
  return checked.length
    ? PROOF_FOUR.real.risks(
        checked.map((layer) => `«${layer.title}»`).join(', '),
      )
    : PROOF_FOUR.real.visual;
}

export const NEXT_FOUR = {
  title: 'Выпуск',
  text: 'Осталось выпустить. Перед этим — последний взгляд: что измерено, что принято как риск, а что не проверено.',
  go: 'К пятой главе',
} as const;

/**
 * P7.7: what each layer changes, shown rather than told. Numbers are
 * measured live from the two previews on screen; the motion and tests
 * demonstrations are labelled as simulations and run nothing real.
 */
export const PROOF_DEMO = {
  label: 'Что меняется',
  before: 'Без слоя',
  after: 'Со слоем',
  design: {
    caption: 'Роли текста на странице — измерено в двух макетах сравнения:',
    roles: [
      ['kicker', 'Надзаголовок'],
      ['title', 'Заголовок'],
      ['lead', 'Текст'],
      ['secondary', 'Подпись'],
    ] as const,
    same: 'Надзаголовок и текст набраны одинаково — глазу не за что зацепиться.',
    system:
      'У каждой роли свой шрифт, размер или цвет — иерархия читается сразу.',
  },
  motion: {
    caption:
      'Нажмите «Показать изменение»: в обоих списках появится новая строка.',
    run: 'Показать изменение',
    reset: 'Сначала',
    item: (n: number) => `Задача ${n}`,
    abrupt: 'Рывком: строка просто возникает',
    smooth: 'С переходом: видно, что появилось',
    reduced:
      'В вашей системе включено уменьшение движения: новая строка подсвечивается без анимации.',
    sim: 'Живой пример, вне макета',
  },
  mobile: {
    caption: 'Ширина страницы на экране телефона — измерено в макете:',
    overflow: (page: string, screen: string, out: string) =>
      `Страница ${page} на экране ${screen}: ${out} уходят за правый край — читать приходится, листая вбок.`,
    fits: (page: string) =>
      `Страница ${page}: сетка перестроилась в колонку, всё видно без прокрутки вбок.`,
    note: 'Макет не уменьшают, чтобы влез: лишнее честно уходит за край.',
  },
  a11y: {
    caption: 'Контраст серой подписи — посчитан по цветам в макете:',
    ratio: (r: string, ok: boolean) =>
      `${r} : 1 — ${ok ? 'читается' : 'ниже нормы 4,5 : 1, легко пропустить'}`,
    focusCaption:
      'Нажмите «Показать фокус» и сравните, видно ли выбранную кнопку.',
    showFocus: 'Показать фокус',
    hideFocus: 'Скрыть фокус',
    sample: 'Отправить',
    noRing: 'фокус не виден',
    ring: 'видно, где вы',
  },
  tests: {
    sim: 'Симуляция — настоящие тесты здесь не запускаются',
    change: 'Изменение: кнопку «Назад» перенесли в шапку.',
    run: 'Внести изменение',
    again: 'Ещё раз',
    scenarios: [
      'Бриф собирает страницу',
      '«Назад» возвращает к проверке',
      'Выпуск доступен',
    ],
    broken: 1,
    none: 'Проверок нет: релиз уходит, сломанный «Назад» находит посетитель.',
    caught: 'Сценарий упал до выпуска: релиз ждёт исправления.',
    pass: 'проходит',
    fail: 'упал',
    skip: 'не проверено',
  },
} as const;
