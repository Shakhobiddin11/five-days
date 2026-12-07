// The reasons to hire, exactly as the owner approved them: reason 1 first,
// then reasons 2, 3 and 5 of the draft list on 2026-12-03 ("as written").
// Every chapter and the finale read from here; nothing else words a reason.
// Numbering follows the chapters that earn them (1, 2, 3, 5 → № 1–4).

export interface Reason {
  n: 1 | 2 | 3 | 4;
  chapter: 1 | 2 | 3 | 5;
  text: string;
  /** What in the real project shows it, with its records. */
  proof: string;
  refs: readonly string[];
}

export const REASONS: readonly Reason[] = [
  {
    n: 1,
    chapter: 1,
    text: 'Я сокращаю объём раньше, чем он съест время на проверку.',
    proof:
      'Ни одна из шести дополнительных идей не вошла в релиз: AI-чат, 3D, тёмная тема, английский, звук и знакомство остались в симуляции.',
    refs: ['D-006', 'D-016', 'D-038', 'D-043'],
  },
  {
    n: 2,
    chapter: 2,
    text: 'Я ускоряюсь с AI, но не отдаю ему ответственность.',
    proof:
      'Codex строил приложение, Claude Code независимо проверял. Задачи, одобрения и закрытие первой фазы оставались за мной.',
    refs: ['D-008', 's-2026-12-02-06', 's-2026-12-02-07', 's-2026-12-02-10'],
  },
  {
    n: 3,
    chapter: 3,
    text: 'Я не верю отчёту AI на слово — я проверяю поведение.',
    proof:
      'Петлю кнопки «Назад» нашло независимое ревью. Codex воспроизвёл её в браузере и исправил, повторное ревью подтвердило исправление.',
    refs: ['D-037', 's-2026-12-02-07', 's-2026-12-02-08', 's-2026-12-02-09'],
  },
  {
    n: 4,
    chapter: 5,
    text: 'Я выпускаю с названными рисками, а не наугад.',
    proof:
      'Развёрнутую сборку первой фазы я проверил на Samsung с Android. Позже Claude Code сверил 832 браузерных замера в 288 состояниях, без расхождений.',
    refs: ['D-029', 's-2026-12-02-11', 's-2026-12-02-18'],
  },
];

export const reasonFor = (chapter: Reason['chapter']) =>
  REASONS.find((r) => r.chapter === chapter)!;
