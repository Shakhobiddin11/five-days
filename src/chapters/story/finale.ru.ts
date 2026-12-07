import { FEATURE_BY_ID, LAYERS } from '../../content/scenario.ru';
import { executorFor } from '../../engine/selectors';
import type { RunState } from '../../engine/types';
import { counted } from '../../finale/finaleCopy.ru';
import type { PreflightFinding } from '../../qa/runPreflight';

export const RECAP = {
  title: 'Пять решений вашей недели',
  lead: 'Что получилось в вашем запуске симуляции и что зафиксировано в проекте.',
  yours: 'Ваш запуск',
  mine: 'Реально · в проекте',
  sources: 'Источники',
  chapters: [
    {
      title: 'Обещание',
      mine: 'В релиз вошло ядро. Шесть дополнительных идей остались в симуляции.',
      refs: ['D-016', 'D-038', 'D-039', 'D-040', 'D-041', 'D-042', 'D-043'],
    },
    {
      title: 'Команда',
      mine: 'Задачи и одобрения были за автором. Codex строил, Claude Code независимо проверял.',
      refs: ['D-008', 's-2026-12-02-06', 's-2026-12-02-07', 's-2026-12-02-10'],
    },
    {
      title: 'Ошибка',
      mine: 'Claude Code нашёл петлю с «Назад», Codex исправил переход, а повторное ревью подтвердило исправление.',
      refs: ['D-037', 's-2026-12-02-07', 's-2026-12-02-08', 's-2026-12-02-09'],
    },
    {
      title: 'Отделка',
      mine: 'Сайт получил все пять слоёв. Независимый прогон подтвердил 832 ожидаемые находки в 288 состояниях.',
      refs: ['D-044', 's-2026-12-02-18'],
    },
    {
      title: 'Выпуск',
      mine: 'Автор выложил первый каркас и визуально проверил его экраны на Samsung с Android.',
      refs: ['D-029', 's-2026-12-02-11'],
    },
  ],
} as const;

function reviewResult(state: RunState): string {
  if (executorFor(state, 'journey') === 'self')
    return 'Вы собрали путь сами. Ошибка с «Назад» осталась историческим примером.';
  if (state.featuredReview === 'found')
    return 'Вы нашли и закрыли ошибку с «Назад».';
  if (state.featuredReview === 'skipped')
    return 'Вы пропустили проверку ошибки с «Назад» в своём плане.';
  return state.reviewed.includes('journey')
    ? 'Вы проверили работу AI над навигацией.'
    : 'В вашем плане навигация AI осталась без ревью.';
}

function releaseResult(
  state: RunState,
  report: readonly PreflightFinding[] | undefined,
): string {
  if (!state.preflightRun) return 'Вы выпустили без браузерной проверки.';
  if (!report)
    return 'Отметка о проверке сохранена. Отчёт с измерениями для этого запуска недоступен.';
  if (report.length === 0)
    return 'Браузерный прогон и правила модели не дали замечаний.';
  const accepted = report.filter(({ key }) => state.accepted.includes(key));
  const measured = report.some(({ detection }) => detection !== 'rule');
  const findings = measured
    ? 'В отчёте есть находки браузерной проверки.'
    : 'В отчёте остались замечания по правилам модели.';
  return accepted.length
    ? `${findings} При выпуске принято ${counted(accepted.length, ['риск', 'риска', 'рисков'])}.`
    : findings;
}

export function recapRows(
  state: RunState,
  report?: readonly PreflightFinding[],
) {
  const ideas = state.kept.filter((id) => !FEATURE_BY_ID[id].mandatory).length;
  const ai = state.kept.filter((id) => executorFor(state, id) === 'ai').length;
  const all = state.kept.length;
  const results = [
    ideas
      ? `Обязательное ядро и ещё ${counted(ideas, ['идея', 'идеи', 'идей'])}.`
      : 'Вы оставили только обязательное ядро.',
    ai === all
      ? 'Вы поручили AI всю сборку.'
      : ai === 0
        ? 'Вы собрали всё сами.'
        : `Вы поручили AI ${ai} из ${all} задач.`,
    reviewResult(state),
    `Вы выбрали ${state.layers.length} из ${LAYERS.length} слоёв качества.`,
    releaseResult(state, report),
  ] as const;
  return RECAP.chapters.map((chapter, i) => ({
    ...chapter,
    n: i + 1,
    yours: results[i],
  }));
}
