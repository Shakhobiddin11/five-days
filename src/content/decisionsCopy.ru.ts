import type { AiTool, CheckId } from '../engine/types';

const hourFormat = new Intl.NumberFormat('ru-RU');

export const decisionCopy = {
  hours: (value: number) => hourFormat.format(value) + '\u00a0ч',
  lowBudget: (needed: string, remaining: string) =>
    `Для этого нужно ${needed}. Доступно ${remaining}.`,
  tool: {
    chatgpt: 'ChatGPT',
    codex: 'Codex',
    'claude-code': 'Claude Code',
  } satisfies Record<AiTool, string>,
  check: {
    overflow: 'Ширина на телефоне',
    contrast: 'Контраст текста',
    tapTarget: 'Области нажатия',
    altText: 'Описания изображений',
    accessibleName: 'Названия кнопок и ссылок',
    secretInClient: 'Ключи доступа',
    bundleBudget: 'Размер сборки',
    mixedLanguage: 'Язык интерфейса',
    autoplayAudio: 'Автовоспроизведение звука',
    noSkip: 'Возможность пропуска',
    stateLost: 'Сохранение прохождения',
    noTests: 'Проверка регрессий',
  } satisfies Record<CheckId, string>,
  model: 'МОДЕЛЬ',
  real: 'РЕАЛЬНО',
  review: 'Проверить',
  reviewSection: 'Ревью задач AI',
  noReview:
    'Среди остальных задач нет результатов AI, которые нужно проверить.',
  reviewGuide:
    'Выберите, какие результаты AI проверить. Ревью тратит часы и предотвращает дефект в превью.',
  featured: 'Главный кейс ревью',
  placeholder: 'Учебный пример',
  playInstruction:
    'После релиза кнопка «Назад» снова открывает финал. Выберите строку, которая создаёт этот переход.',
  modelInstruction: 'Выберите фрагмент, в котором возникла проблема.',
  codeTarget: 'Выбрать',
  noEffect:
    'Вы собрали сценарий вручную. Этот кейс из реальной разработки открыт для разбора и не тратит часы.',
  modelNoEffect: 'Этот пример можно разобрать без затрат часов.',
  reveal: 'Показать разбор',
  showCode: 'Показать код',
  enlargeScreenshot: (alt: string) => 'Увеличить изображение · ' + alt,
  enlargedScreenshot: 'Изображение крупным планом',
  closeScreenshot: 'Закрыть изображение',
  codeLabel: 'Фрагмент кода',
  codeLine: (line: number) => 'Строка ' + line,
  hint: 'Подсказка',
  hintRegion: 'Область отмечена подсказкой.',
  hintQuadrant: (left: boolean, top: boolean) =>
    'Проверьте ' +
    (top ? 'верхнюю ' : 'нижнюю ') +
    (left ? 'левую' : 'правую') +
    ' четверть изображения.',
  skipReview: 'Пропустить ревью',
  reviewSkipped:
    'Ревью пропущено. Вы можете вернуться к поиску или продолжить с риском в превью.',
  reviewFound: 'Проблема найдена. Ревью учтено в плане.',
  reviewLog: 'В этот раз AI не ошибся там, где я проверял. Вот что я проверял.',
  modelReviewLog: 'Пример записи о ревью.',
  receiptDetails: 'Квитанция ревью',
  receiptActor: 'Исполнитель',
  prompt: 'Фрагмент промпта',
  result: 'Что получилось',
  impact: 'В чём проблема',
  fix: 'Как исправить',
  commit: 'Открыть коммит',
  run: 'Запустить проверку',
  rerun: 'Запустить проверку ещё раз',
  running: 'Измеряем превью…',
  failed:
    'Проверка не завершилась. Запустите её ещё раз или продолжите с прогнозом модели.',
  resultHeading: 'Результаты проверки',
  checked: 'Без замечаний',
  measured: 'ИЗМЕРЕНО В DOM',
  modelRule: 'ПРАВИЛО МОДЕЛИ',
  measuredTitle: 'Замеры в браузере',
  modelTitle: 'Правила модели',
  measuredGuide:
    'Браузер измеряет собранное превью на телефоне и компьютере. Ширину и области нажатия он проверяет на телефоне.',
  modelGuide:
    'Семь правил оценивают выбранные решения сценария. Например, риск регрессии зависит от слоя автотестов.',
  releaseGuide:
    'Запустите проверку, чтобы увидеть замеры превью и риски модели. Вы можете исправить находку за часы или принять риск и выпустить с ней.',
  countsGuide:
    'Дефекты превью связаны с реализацией функций. В число находок также входят риски из-за отсутствующих слоёв качества.',
  unchecked:
    'Выпуск без проверки использует прогноз модели. Замеров браузера в таком результате нет.',
  restoredCheck:
    'В сохранённом плане проверка завершена. Пока результаты замеров в этом окне недоступны, список рисков берётся из прогноза модели.',
  recheck: 'После исправления превью проверится ещё раз.',
  source: 'Источник',
  interfaceSource: 'сам интерфейс',
  fixAction: 'Исправить',
  layerAction: 'Добавить слой',
  accept: 'Принять риск',
  accepted: 'Риск принят',
  confirm: (count: number) =>
    `Открытые находки: ${count.toLocaleString('ru-RU')}. Выпустить с этими рисками?`,
  confirmUnchecked: (count: number) =>
    `Открытые риски по прогнозу: ${count.toLocaleString('ru-RU')}. Выпустить без результатов проверки?`,
  confirmShip: 'Да, выпустить',
  return: 'Назад',
} as const;
