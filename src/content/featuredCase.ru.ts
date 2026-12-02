import type { FeaturedCase } from '../engine/types';

export const FEATURED_CASE: FeaturedCase = {
  provenance: 'placeholder',
  kind: 'code',
  code: {
    language: 'HTML / CSS',
    text: [
      '<nav aria-label="Дни недели">',
      '  <button class="day" type="button">День 3</button>',
      '</nav>',
      '<style>',
      '  .day { width: 18px; height: 18px; }',
      '</style>',
    ].join('\n'),
  },
  hotspots: [
    {
      id: 'navigation-label',
      lines: { from: 1, to: 1 },
      correct: false,
      label: 'Подпись навигации',
      explanation: 'Подпись объясняет назначение навигации экранному диктору.',
    },
    {
      id: 'button-markup',
      lines: { from: 2, to: 2 },
      correct: false,
      label: 'Разметка кнопки',
      explanation: 'У кнопки есть текст и стандартное поведение при нажатии.',
    },
    {
      id: 'target-size',
      lines: { from: 5, to: 5 },
      correct: true,
      label: 'Размер кнопки',
      explanation: 'По цели в 18 × 18 пикселей сложно попасть пальцем.',
    },
  ],
  promptExcerpt: 'Сделай компактные кнопки навигации по дням.',
  whatAiDid: 'В примере размер кнопки ограничен 18 × 18 пикселями.',
  whyProblem: 'На телефоне по такой цели сложно попасть пальцем.',
  howFixed: 'Увеличить область нажатия и пройти навигацию на узком экране.',
  defectCheck: 'tapTarget',
};
