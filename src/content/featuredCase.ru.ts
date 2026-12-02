import type { FeaturedCase } from '../engine/types';

export const FEATURED_CASE: FeaturedCase = {
  provenance: 'real',
  kind: 'code',
  evidenceId: 's-2026-12-02-06',
  code: {
    language: 'TypeScript',
    // Verbatim src/screens/Release.tsx from PR #1 at 0055f5f.
    text: [
      "import { useEffect } from 'react';",
      "import type { Route } from '../app/router';",
      '',
      'export function Release({ navigate }: { navigate: (route: Route) => void }) {',
      '  useEffect(() => {',
      "    navigate('finale');",
      '  }, [navigate]);',
      '  return null;',
      '}',
    ].join('\n'),
  },
  hotspots: [
    {
      id: 'release-effect',
      lines: { from: 5, to: 5 },
      correct: false,
      label: 'Эффект при открытии экрана',
      explanation:
        'Эффект запускает переход при открытии релиза. Запись в истории создаёт вызов внутри эффекта.',
    },
    {
      id: 'finale-navigation',
      lines: { from: 6, to: 6 },
      correct: true,
      label: 'Автопереход на финал',
      explanation:
        'Вызов добавляет финал в историю. При возврате на релиз тот же переход запускается снова.',
    },
    {
      id: 'empty-release-view',
      lines: { from: 8, to: 8 },
      correct: false,
      label: 'Разметка промежуточного экрана',
      explanation:
        'Промежуточный экран остаётся пустым до перехода. Историю меняет сам переход.',
    },
  ],
  promptExcerpt: 'Back navigation works via the browser.',
  whatAiDid:
    'В PR №1 Codex реализовал автопереход на финал при открытии релиза. Переход добавлял запись в историю браузера.',
  whyProblem:
    'Кнопка «Назад» возвращала на экран релиза, откуда автопереход снова вёл на финал. Петля блокировала возврат к пятому дню.',
  howFixed:
    'Claude Code выявил цикл на ревью. Codex добавил replace: true, чтобы переход заменял запись релиза в истории. Четыре теста Chromium подтвердили исправление.',
  commitUrl:
    'https://github.com/Shakhobiddin11/five-days/commit/19b53ce64995ab444c3f6a9ddeb64fa409a88415',
  defectCheck: 'tapTarget',
};

export const FEATURED_CASE_SIMULATION_NOTE =
  'Если пропустить ревью, в превью появятся кнопки дней размером 18 × 18 px. Проверка областей нажатия измерит их размер.';
