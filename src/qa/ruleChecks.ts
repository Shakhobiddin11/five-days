import type { CheckId } from '../engine/types';
import type { DomCheckId } from './checks';

type RuleCheckId = Exclude<CheckId, DomCheckId>;

export const RULE_CHECK_NOTES: Partial<Record<CheckId, string>> = {
  secretInClient:
    'В реальном проекте репозиторий и сборку сканируют на секреты.',
  bundleBudget: 'В реальном проекте размер сборки проверяют в CI.',
  mixedLanguage: 'В реальном проекте переводы проверяют на каждом экране.',
  autoplayAudio:
    'В реальном проекте проверяют, играет ли звук при первом открытии страницы.',
  noSkip:
    'В реальном проекте возможность пропуска проверяют браузерным тестом.',
  stateLost:
    'В реальном проекте ссылку открывают в новом браузерном контексте.',
  noTests: 'В реальном проекте тесты основных сценариев запускают в CI.',
} satisfies Record<RuleCheckId, string>;
