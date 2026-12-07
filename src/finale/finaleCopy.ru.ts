import { LINKS } from '../content/links';

const source = (path: string) =>
  LINKS.github
    ? `${LINKS.github}/blob/79d477b97de72eb37aa189c96fad863af2206e16/${path}`
    : null;

export const finaleCopy = {
  projectHeading: 'Разбор проекта',
  shipped: 'Что ушло в релиз',
  sealed: 'Выпущено',
  heroProduct:
    'Сайт, который вы собрали за пять глав: каждый блок — ваше решение.',
  shippedContents: 'Макет, функции и риски',
  features: 'Функции',
  layers: 'Слои качества',
  accepted: 'Принятые риски',
  noLayers: 'Дополнительные слои не включены.',
  noRisks: 'Принятых рисков нет.',
  cleanTitle: 'Релиз прошёл проверку',
  restoredTitle: 'Релиз по сохранённому плану',
  riskyTitle: 'Релиз с принятыми рисками',
  uncheckedTitle: 'Релиз без проверки',
  findingsTitle: 'Релиз с замечаниями',
  headlines: {
    clean: 'Обещание стало проверенным релизом.',
    restored: 'Ваша неделя в пяти решениях.',
    risky: 'Вы выпустили продукт с открытыми глазами.',
    unchecked: 'Продукт выпущен. Проверка ещё впереди.',
    findings: 'Релиз готов. Видно, что улучшить дальше.',
  },
  unchecked:
    'Вы выпустили продукт без браузерной проверки макета. Риски рассчитаны по модели.',
  restoredCheck:
    'В сохранённом прохождении отмечена выполненная проверка. В ссылке сохранён план, а замеры сюда не входят.',
  closing: [
    'Для меня AI — не способ сделать работу за человека, а возможность создавать больше, быстрее проверять идеи и уделять больше внимания качеству.',
    'Именно такой подход я хотел показать в этом проекте.',
  ],
  thanksVisitor: 'Спасибо, что прошли эти пять дней вместе со мной.',
  thanksRecruiter: 'Спасибо, что уделили время этому проекту.',
  previewNote:
    'Это макет продукта. Кнопки внутри него неактивны. Вид устройства можно переключать.',
  compare: 'Сравнить недели и изучить ошибки',
  reasons: 'Причины работать со мной',
  reasonSources: 'Источники',
  reasonSourcesByChapter: {
    1: [
      ['D-006 · Статическое приложение', source('DECISIONS.md#L56-L62')],
      ['D-009 · Русский интерфейс', source('DECISIONS.md#L86-L92')],
      ['D-016 · Объём релиза', source('DECISIONS.md#L159-L165')],
    ],
    2: [
      [
        'Независимое ревью первой фазы',
        source('docs/codex/P0-fixes-prompt.md'),
      ],
    ],
    3: [
      ['Отчёт Codex об исправлении', source('docs/codex/P0-fixes-report.md')],
    ],
    5: [
      ['Моя проверка на Samsung', source('docs/prompts/s-2026-12-02-11.md')],
      [
        'Независимый браузерный прогон',
        source('docs/qa/preflight-sweep/README.md#results'),
      ],
    ],
  },
  workflow: 'AI Workflow — как это было на самом деле',
  stack: 'Стек',
  github: 'Код на GitHub',
  worklog: 'AI_WORKLOG.md',
  shareProject: 'Скопировать ссылку на проект',
  shareRun: 'Скопировать ссылку на свой результат',
  copied: 'Ссылка скопирована.',
  shareProjectField: 'Ссылка на проект',
  shareRunField: 'Ссылка на свой результат',
  shareFallback: 'Скопируйте выделенную ссылку.',
  restart: 'Пройти заново',
  startOver: 'К началу',
  revisit: 'Вернуться к проверке',
} as const;

export const realScopeDecisionCopy: Readonly<Record<string, string>> = {
  'D-038':
    'AI-чат остался в симуляции. Для релиза выбрали статическое приложение без подключения к языковой модели.',
  'D-039': '3D-сцена предусмотрена только внутри симуляции.',
  'D-040': 'Тёмная тема предусмотрена только внутри симуляции.',
  'D-041':
    'Интерфейс выпустили на русском. Английский язык доступен как выбор в симуляции.',
  'D-042': 'Звук предусмотрен только внутри симуляции.',
  'D-043':
    'Стартовый экран входит в релиз. Дополнительное обучение предусмотрено только внутри симуляции.',
};

export function counted(
  count: number,
  [one, few, many]: readonly [string, string, string],
): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  const noun =
    mod100 >= 11 && mod100 <= 14
      ? many
      : mod10 === 1
        ? one
        : mod10 >= 2 && mod10 <= 4
          ? few
          : many;
  return `${count} ${noun}`;
}
