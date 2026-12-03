import { FEATURES, LAYER_BY_ID } from '../content/scenario.ru';
import type { PreviewState } from '../engine/types';
import { BLOCK_LABELS } from '../preview/previewCopy.ru';

export function previewStory(
  day: number,
  state: PreviewState,
  overBudget: boolean,
) {
  switch (day) {
    case 1: {
      const count = FEATURES.filter(({ previewBlock }) =>
        state.blocks.includes(previewBlock),
      ).length;
      return {
        stage: 'Чертёж',
        short: `В каркасе ${count} из ${FEATURES.length} функций`,
        detail:
          'Функции пока видны как блоки. Меняйте объём и смотрите, как собирается структура сайта.',
      };
    }
    case 2:
      return {
        stage: 'Сборка',
        short: overBudget
          ? 'План пока выходит за бюджет'
          : 'Структура сайта собрана',
        detail: overBudget
          ? 'Черновик показывает состав сайта. Чтобы перейти к ревью, сократите объём или сократите время сборки с AI.'
          : 'Функции уже видны в черновике. Распределение задач меняет стоимость сборки и то, что предстоит проверить.',
      };
    case 3:
      return {
        stage: 'Ревью',
        short: 'Черновик перед доводкой',
        detail:
          'Функции собраны. Последствия пропущенного ревью проявятся в макете, когда вы перейдёте к улучшениям.',
      };
    default: {
      const hasDesign = state.layers.includes('design');
      const hasMobile = state.layers.includes('mobile');
      return {
        stage: day === 4 ? 'Доводка' : 'Предрелизный макет',
        short: hasDesign
          ? 'Дизайн-система применена'
          : 'Черновой стиль · без дизайн-системы',
        detail:
          `${hasDesign ? 'Функции и оформление собраны.' : 'Функции собраны. В модели ещё не включена дизайн-система, поэтому оформление остаётся черновым.'}` +
          (state.device === 'phone' && !hasMobile
            ? ' Мобильная сетка ещё не адаптирована.'
            : ''),
      };
    }
  }
}

export function previewChange(previous: PreviewState, current: PreviewState) {
  const layerAdded = current.layers.find(
    (layer) => !previous.layers.includes(layer),
  );
  if (layerAdded) return `Добавлен слой «${LAYER_BY_ID[layerAdded].title}»`;
  const layerRemoved = previous.layers.find(
    (layer) => !current.layers.includes(layer),
  );
  if (layerRemoved) return `Снят слой «${LAYER_BY_ID[layerRemoved].title}»`;
  const blockAdded = current.blocks.find(
    (block) => !previous.blocks.includes(block),
  );
  if (blockAdded) return `Добавлен блок «${BLOCK_LABELS[blockAdded]}»`;
  const blockRemoved = previous.blocks.find(
    (block) => !current.blocks.includes(block),
  );
  if (blockRemoved) return `Убран блок «${BLOCK_LABELS[blockRemoved]}»`;
  if (
    current.stage === 'assembled' &&
    previous.defects.some((defect) => !current.defects.includes(defect))
  ) {
    return 'Исправление применено к макету';
  }
  return undefined;
}
