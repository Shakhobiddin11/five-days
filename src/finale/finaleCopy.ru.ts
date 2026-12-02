import { LINKS } from '../content/links';

const source = (path: string) =>
  LINKS.github
    ? `${LINKS.github}/blob/79d477b97de72eb37aa189c96fad863af2206e16/${path}`
    : null;

export const finaleCopy = {
  model: 'МОДЕЛЬ',
  real: 'РЕАЛЬНО',
  stamp: 'Итог производственной недели',
  shipped: 'Что ушло в релиз',
  features: 'Функции',
  layers: 'Слои качества',
  accepted: 'Принятые риски',
  noLayers: 'Дополнительные слои не включены.',
  noRisks: 'Принятых рисков нет.',
  reasons: 'Причины работать со мной',
  reasonScope: 'Мыслю продуктом',
  reasonReview: 'Руковожу работой AI и проверяю результат',
  reasonQuality: 'Отвечаю за качество',
  evidenceScope: 'Как ограничили объём на старте',
  evidenceReview: 'Что нашло независимое ревью',
  evidenceQuality: 'Как сверили реальные измерения',
  scopeUrl: source('DECISIONS.md#L299-L305'),
  reviewUrl: source('docs/codex/P0-fixes-report.md'),
  qualityUrl: source('docs/qa/preflight-sweep/README.md#results'),
  workflow: 'AI Workflow — как это было на самом деле',
  stack: 'Стек',
  github: 'Код на GitHub',
  worklog: 'AI_WORKLOG.md',
  share: 'Скопировать ссылку на свою неделю',
  copied: 'Ссылка скопирована.',
  shareField: 'Ссылка на свою неделю',
  shareFallback: 'Скопируй выделенную ссылку.',
  restart: 'Пройти заново',
  revisit: 'Вернуться к плану',
} as const;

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
