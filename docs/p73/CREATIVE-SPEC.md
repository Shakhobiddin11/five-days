# P7.3 shared creative specification: «Гранки»

The owner approved the «Гранки» direction and the full plan on 2026-12-03. This document is the contract between Claude Code and Codex for building it. Both agents build **one** experience on the existing routes. Neither builds a competing version.

## 1. The idea in one paragraph

The visitor spends a week in the candidate's place, building _this very site_. The product page they are building is always the main character on screen. Each chapter is built around one real decision the candidate faced:

1. it sets up the situation;
2. it demonstrates the mechanic before asking for anything;
3. the visitor acts directly on the product and sees the consequence on it;
4. the chapter resolves, and the candidate's real decision appears beside the visitor's, with sources;
5. one reason to hire is earned.

The finale gathers the five proofs («гранки») into the final product and the three reasons.

## 2. What every chapter must convey, without a ten-part form

| Visitor question                                           | Where it is answered                                                                                                                     |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| What happened so far? What is the situation?               | **Title card** (one line) and the **«Ранее / Сейчас» strip**, which is two short sentences                                               |
| Why does it matter? What is my goal?                       | **Situation**: one sentence of stakes and one bold goal                                                                                  |
| What can I do? What will it change?                        | **Demonstration**: the product shows the mechanic once (an animated arrow or ghost click), then the **first action** button              |
| What is the trade-off?                                     | The **ruler or meter** and the product react to every action; each reaction comes with a one-line consequence message in `role="status"` |
| What did the candidate actually decide? What does it show? | **Reveal**: РЕАЛЬНО with refs, a personalised verdict, and the reason to hire                                                            |
| Why move on?                                               | **Transition**: the next chapter's question, which follows from this chapter's outcome                                                   |

Terms are explained by example the first time they appear, in a single sentence. Examples: «Ревью — это когда вы сами проверяете, что сделал AI, прежде чем показать людям». «Доступность — сайт удобен и тем, кто не видит экран или пользуется клавиатурой». Words like DOM, preflight, regression and scope never appear on their own without such a gloss.

## 3. Chapter narrative

Chapters are narrative, not a calendar. Every reveal states the real date and its records.

| #   | Title           | Situation → goal                                                    | Signature interaction                                                                                                                                     | Product transformation                                                 | Real reveal (sources)                                                                                                          | Reason to hire                                                          |
| --- | --------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| 0   | Приглашение     | MOX asked why to work with me → you'll build this site in my place  | The page assembles itself; three-step explainer                                                                                                           | Mini-site builds                                                       | This site is the product (D-002)                                                                                               | —                                                                       |
| 1   | **Обещание**    | The brief is on the desk → promise what fits                        | Requirements are pulled into the page. Guided first action (taken from Codex's prototype): one requirement is pre-highlighted. Ideas tempt.               | Blocks arrive; the ruler spills past 30 h                              | Kept none of six (D-006, D-038…D-043); model week (D-045)                                                                      | **Approved:** «Я сокращаю объём раньше, чем он съест время на проверку» |
| 2   | **Команда**     | The plan exists; someone has to build it → split the work           | Task cards travel to Codex, Claude Code, ChatGPT or "Я"; every AI card leaves a «проверить» tag on its block                                              | AI blocks appear hatched «не проверено»; hours shrink                  | Real roles (D-008); who built, reviewed and deployed (s-2026-12-02-07/08/11)                                                   | **Approved:** «Я ускоряюсь с AI, но не отдаю ему ответственность»              |
| 3   | **Ошибка**      | It works … until a real user presses Back → investigate             | 1) Press Back in the mini-site and get trapped (a visual loop). 2) Optional deeper layer: find the line in the real code. 3) Broken vs fixed side by side | The loop breaks; unchecked blocks show their defect                    | The real P0 Back loop: Claude Code found it (s-07), Codex fixed it in `19b53ce` (s-08), re-check (s-09), owner approved; D-037 | **Approved:** «Я не верю отчёту AI на слово — я проверяю поведение»            |
| 4   | **Отделка**     | It works, but it isn't a product yet → spend what's left on quality | Before/after wipe per layer on the page; desktop→phone morph; contrast and focus demo; motion preview; "what tests catch" illustration                    | Draft → finished product, layer by layer                               | Five layers implemented; 832/0 DOM sweep (s-2026-12-02-18)                                                                     | (supports reason 3)                                                     |
| 5   | **Выпуск**      | Ready to publish? → check, then decide                              | An inspection scan line runs over the page; findings are pinned on the affected blocks, then fixed or accepted; signing the proof makes the release       | Red-pencil marks become fixed or accepted; a stamp; the page goes live | Real checks; the owner's Samsung check (s-2026-12-02-11)                                                                       | **Approved:** «Я выпускаю с названными рисками, а не наугад»                   |
| F   | **Пять гранок** | Your week, chapter by chapter → see what it built                   | Five proofs fan out; each opens to show your choice and mine                                                                                              | The final product, full screen                                         | Model weeks only, never real durations; the approved note; contacts                                                            | All four reasons, with evidence                                         |

The owner approved reasons 2, 3 and 5 as written on 2026-12-03, in addition to reason 1. The finale shows all four (MOX asks for at least three).

## 4. Motion and interaction language (shared)

Tokens are in `src/chapters/kit/motion.css`, and both agents use only these.

| Purpose                          | Token                              | Use                                                  |
| -------------------------------- | ---------------------------------- | ---------------------------------------------------- |
| Something arrives because of you | `--m-arrive` 600 ms, ease-out-expo | A block lands in the product; a card lands in a lane |
| A cost changes                   | `--m-meter` 240 ms                 | Ruler segments, counters                             |
| A warning                        | `--m-nudge` 420 ms, one shake      | Over budget; the trapped Back                        |
| A reveal                         | `--m-stamp` 650 ms                 | Real decision, release stamp                         |
| A chapter opening                | `--m-title` ≤ 2.2 s total, once    | Title card lines                                     |

Rules:

- One orange highlight at a time. Orange means "this changed because of you".
- Every animation ends in under a second, except the once-only title card, which is skippable.
- Nothing loops. Nothing blocks input.
- `prefers-reduced-motion` shows the end state at once.
- The View Transitions API may be used for chapter changes, with a plain fallback. Shared-element (FLIP) transitions are allowed when a card moves into the product.
- **No nested scrolling.** The product frame shows the whole page and scales to fit its column. On phones it is pinned at the top and shows a cropped window that pans to the changed block. That window has no scrollbar of its own.

## 5. Visual rules

- Editorial identity: paper, ink and signal orange; Onest and JetBrains Mono.
- Chapter title cards use a large outlined numeral, optically aligned to the text baseline and grid (fixing the «01» drift).
- At 1366×768 and at 375×812, the first action of every chapter is visible without scrolling. Headings scale with `clamp()` against the viewport height as well as width.
- Every action has a visible relationship to the product element it affects: a matching highlight, a shared label, and the product panning to it.

## 6. Component contract (frozen after Claude Code's first kit push)

Everything is under `src/chapters/`.

```ts
// kit/ — owned by Claude Code
ChapterTitle      { n, title, lines, cta, onOpen }        // shown when ChapterScreen's `entered` is true (RunProvider `edited`); no storage
ChapterLayout     { kicker, story: ReactNode, product: ReactNode, phase? }
Situation         { previously?, now, stakes, goal }
Stage             { preview: PreviewState, fresh?: PreviewBlockId | null,
                    notes?: { block: PreviewBlockId; text: string; tone: 'add'|'risk'|'fix'|'real' }[],
                    label, onDeviceChange? }
HourRuler         { segments: { id, hours, tone }[], budget, label, marker? }
Reveal            { title, points: { text, refs }[], model?, verdict, reason?: { n, text }, chronology }
NextChapter       { n, title, text, action: ReactNode }
Ref               { id }                                   // D-… / s-… → source link
// ChapterScreen.tsx — drop-in for <Day>: title card → <ChapterN state dispatch onRelease/> → NextChapter
type ChapterProps = { state: RunState; dispatch: Dispatch<Action>; onRelease?: (f?) => void };
```

Each chapter body composes kit parts and owns its product presentation.

## 7. File ownership (non-overlapping)

**Claude Code**

- `src/chapters/kit/**`, `src/chapters/ChapterScreen.tsx`
- `src/chapters/{opening,one,two,four}/**`, `src/chapters/finale/Recap*`
- `src/chapters/story/{opening,one,two,four,finale}.ru.ts`, `src/chapters/story/*.test.ts` for those files
- `e2e/chapters-*.spec.ts` for the opening and chapters 1, 2 and 4
- `docs/p73/**`
- The temporary `#/p73` harness, removed once wired

**Codex**

- `src/App.tsx`, `src/main.tsx` (after the harness is removed), `src/screens/**` (Intro → `<Opening>`, Day → `<ChapterScreen>`, Release, Finale)
- `src/chapters/{three,five}/**`, `src/chapters/story/{three,five}.ru.ts` and their tests
- `src/finale/**` (mounts `Recap`), `src/journey/**` (legacy: reuse `FlawHunt` in chapter 3, retire the rest), `src/engine/**`, `src/app/**`, `src/qa/**`, `src/preview/**`
- The release flash fix
- e2e for the journey, release, finale and smoke tests
- `AI_WORKLOG.md`, `DECISIONS.md`, `docs/prompts/**`

**Shared requests**

- The visitor starts with only mandatory features kept (the Intro start loads `kept: MANDATORY`). This needs the balance tests checked.
- If a chapter needs a new engine action, the owner of `src/engine` adds it with tests.

## 8. Integration

1. Both branches start at `118b299`.
2. Claude Code pushes `claude/p7.3-chapters` early (kit first, then chapters) and keeps the `#/p73` harness playable until wiring lands.
3. Codex merges that branch into its own and wires the routes.
4. One combined candidate goes out as a PR into `p7-acceptance`. Each agent reviews the other's parts.
5. Usability testing uses real participants only, and results are never invented.
6. The owner approves any merge, deployment or submission.
