# P7.3 regression review — candidate `eadef51` (PR #12) vs Claude Code's build

Date: 2026-12-03. Reviewer: Claude Code.

What was compared:

- My build is `claude/p7.3-chapters` at `15878fe`, served on :4293 at `#/p73`.
- The candidate is `eadef5106704066b7f27651dd6ec08577d789200`, served on :4294. It is the same commit Codex previews on :4344.
- Both were run through the same journey at 1366×768 and 375×812 (`compare.mjs`).
- Screenshots are in this folder; the fold metrics are in `log.json`.

## Technical status of the candidate

I reproduced the candidate's automated results:

- tsc, eslint and prettier are clean.
- 289 unit tests passed (1 skipped).
- 126/126 Playwright tests passed.
- Evidence (0 errors), the secret scan (0 matches) and submission validation (0 failed) all pass.

**These numbers do not measure what follows.** None of the regressions below is caught by a test.

## Where the regressions come from

Codex's merge of my branch (`060b1e3`) changed none of my files. Every change to my creative files is in one commit, **`68376c5`** («Complete the chapter recap and acceptance corrections»). The remaining problems come from integrating into the production shell (`b963dbf`), from Codex's chapters 3 and 5 (`b4056f4`), or from my own kit.

| #   | Regression                                                               | Visible effect                                                                                                                                                                                                                                                                                                                         | Cause                                                                                                                                                                                                                                                                                                                   | Introduced by                                                                                                                                                        |
| --- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Most kit motion never runs**                                           | The title card, its lines and CTA, the numeral, the situation strip, the reveal «stamp», the next-chapter fade, the over-budget nudge, segment growth, the guided pulse, the opening underline and the recap cards appear without animation.                                                                                           | CSS Modules rename `ch-*` in `animation:` (for example to `_ch-rise_1rdxe_517`), but the keyframes are global in `motion.css` under plain names. That makes **16 broken references** across `kit`, `parts`, `opening`, `finale` and `four`. Only rules inside `motion.css` itself still animate (block arrival, notes). | **Me**, since `19792f1`. Present in both builds. The earlier `#/p73` prototype (`676dd16`) kept its keyframes inside its own module, which is why its motion worked. |
| 2   | Opening motion also **removed**                                          | The cold-open lines no longer rise in sequence; the lead and actions no longer fade in. Only the underline remains, gated by `data-animate`.                                                                                                                                                                                           | Deleted keyframe rules.                                                                                                                                                                                                                                                                                                 | `68376c5`                                                                                                                                                            |
| 3   | Opening copy lost the «why this format» answer                           | «MOX попросила показать, почему со мной стоит работать. Можно было прислать список причин.» became «Одно задание MOX. Пять дней до релиза.». The lead lost «каждое решение сразу меняет страницу» and «после каждой главы я покажу, как поступил на самом деле» (the second moved below the fold).                                     | Copy edit.                                                                                                                                                                                                                                                                                                              | `68376c5`                                                                                                                                                            |
| 4   | Opening demo is rushed and never settles on the product                  | 360 ms per block (≈1.8 s total, under what the eye can follow); the highlight disappears once assembled.                                                                                                                                                                                                                               | `STEP_MS` changed from 800 to 360; `fresh` only while assembling.                                                                                                                                                                                                                                                       | `68376c5`                                                                                                                                                            |
| 5   | **Chapter title card: CTA below the fold, «01» clipped, big empty band** | At 1366×768 «Открыть бриф» ends at 776 px against a 768 px viewport (mine ends at 709 px). The numeral's bottom is cut off by the viewport.                                                                                                                                                                                            | `.titleCard { min-height: min(100svh − 96px, 760px) }` assumed my harness header. The production shell header plus main padding is ~67 px taller. The empty band above the title is my own composition flaw (`align-items: end` on a full-height card) and exists in both builds.                                       | Integration (`b963dbf`) × my hard-coded 96 px                                                                                                                        |
| 6   | **Hiring reasons don't match your approval**                             | Ch3 shows «Причина № 2 — Организую ревью работы AI». Ch5 shows «№ 3 — Проверяю качество по фактам». The finale lists «Ограничиваю объём релиза», «Организую ревью работы AI» and «Проверяю качество по фактам». Ch2's reason was removed. None of the three statements you approved today appears; the finale also says «три причины». | Codex reused the older P7 finale titles while 2, 3 and 5 were still drafts.                                                                                                                                                                                                                                             | `b4056f4` (ch3/ch5), `68376c5` (ch2 removed), finale titles from `4ded2ec` (P7)                                                                                      |
| 7   | **Mobile annotation cropping**                                           | Long stage notes are cut off at the canvas edge, for example «НА ТЕЛЕФОНЕ ЛЕГКО НАЖАТЬ РЯДОМ И Н…».                                                                                                                                                                                                                                    | `motion.css` pins the note label top-right with `white-space: nowrap` and no max width.                                                                                                                                                                                                                                 | **Me** (kit)                                                                                                                                                         |
| 8   | **Ch4 mobile before/after is unreadable**                                | The shutter cuts two _different_ layouts (mobile off/on, design off/on) into one jumble. The «before» page never looks wider than the screen, because the preview window clips the overflow.                                                                                                                                           | Wrong comparison type for layout-changing layers. Codex's shared-pan fix in `68376c5` is correct and should stay, but it doesn't address this.                                                                                                                                                                          | My design, partly fixed in `15878fe` (side-by-side and edge marker, not yet in the candidate)                                                                        |

## Chapters 3, 5 and the finale (Codex's), reviewed as a first-time visitor

**Chapter 3 «Ошибка».** The strongest new idea in the candidate is the faux browser with a real «← Назад» that loops, plus the before/after route chips and the optional «Разобрать код» layer. Keep all of it. Problems:

- The situation contradicts the story. «Посетитель уже выпустил сайт и хочет вернуться к проверке» — but the visitor has not released anything yet. A first-time visitor reads «посетитель» as themselves.
- The answer arrives before the experiment. The caption «Claude Code заметил петлю… Codex… исправил» sits under the replay before the visitor presses Back, so there is no discovery.
- Two unrelated tasks share the chapter. One is the real Back case; the other is «Ревью задач AI · 0 из 5». Meanwhile the product panel shows the AI-task defect notes, not the Back loop, so action and consequence are in different places.
- The loop is described in text and route chips, not felt. The spec's «trapped» nudge (`--m-nudge`) isn't used.
- The next chapter and its button are visible from the start, which weakens the reveal.

**Chapter 5 «Выпуск».** It is honest, but reads like a QA report:

- Jargon: «находок по прогнозу», «правила модели», «замеры браузера», «ИЗМЕРЕНО В DOM».
- **Running the check changes nothing on the product.** Zero stage notes appear, so the most important consequence in the week is invisible.
- **Releasing jumps straight to the finale.** There is no release moment (stamp, page going live), which the brief asked for. The flash-free transition is correct, but there is nothing in its place.

**Finale.** The content is strong and honest: five proofs with sources, two model weeks without punishment, the closing note and contacts. Problems:

- The headline «Релиз с принятыми рисками» defines the visitor by a negative label rather than their story.
- Jargon chips («ИЗМЕРЕНО В DOM», «МОДЕЛЬ» on every stat).
- The «Фактическое время разработки — нет доступных записей… Записей без длительности: 50» block reads like a debug panel to a visitor.
- The reasons mismatch your approval (row 6).
- There is no motion at all.

**Shell.** The header says «ДЕНЬ 3 / 5» while the chapter says «Глава 3 из 5». Chapters are narrative, not a calendar (CREATIVE-SPEC §3).

## What the candidate improved and should keep

- A tighter desktop opening fold: the CTA ends at 534 px versus 698 px.
- Codex's shared-pan Wipe and the keyboard-focus scroll in `ChapterLayout`.
- 44 px record links.
- Accuracy corrections in Ch2 copy (the Back bug was found in review, not by a real user; AI also reviewed). Keep them, but restore the voice.
- The Ch3 Back replay and code layer.
- The finale's sourced proofs and model-week comparison.
- The flash-free release transition.

## Restore-and-improve plan

**Claude Code (kit, opening, 1, 2, 4):**

1. **Motion fix.** Expose keyframes as tokens (`--kf-rise: ch-rise` …) in `motion.css` and use `animation: var(--kf-rise) …` in every module, Codex's included. I verified that `var()` survives CSS Modules; `:global()` is rejected by the build. Add a unit or Playwright check that every `animation-name` in use matches an existing `@keyframes`, so this can't silently regress again.
2. **Title card.** Size it to the real shell: `100svh − var(--header-height) − main padding`. Recompose it as a centred slate where the numeral sits on the title's baseline, not the viewport bottom. The CTA must be within 768 px at 1366×768 and within 812 px at 375. Add a Playwright fold assertion for it.
3. **Opening.** Restore the «why this format» cold open (keep the candidate's shorter fold), restore the staged reveal, slow the demo to ~700 ms a block, and end on the assembled product with the last block highlighted.
4. **Stage notes.** Wrap at the canvas width, with a two-line maximum and an ellipsis only as a last resort.
5. **Ch4.** Integrate `15878fe`: side-by-side for design and mobile, a switch on phones and the «шире экрана» edge marker. Keep Codex's shared pan for the shutter layers.
6. **Reasons.** One source, `story/reasons.ru.ts`, holding the four statements you approved with their evidence:

   | №   | Chapter | Statement                          |
   | --- | ------- | ---------------------------------- |
   | 1   | Ch1     | «Я сокращаю объём…»                |
   | 2   | Ch2     | «Я ускоряюсь с AI…»                |
   | 3   | Ch3     | «Я не верю отчёту AI на слово…»    |
   | 4   | Ch5     | «Я выпускаю с названными рисками…» |

   The finale reads from the same file. Codex's evidence texts become each reason's proof.

**Proposed for Codex (3, 5, finale, shell):**

- **Ch3:** the visitor's own situation first, then press Back and feel the trap (a nudge plus a loop drawn on the product), then a «what happened» reveal with the real case and sources, then the optional code layer. Give the AI-task review its own beat after the reveal, and show its notes on the product. Hide the next chapter until the reveal.
- **Ch5:** a scan line across the product, with findings pinned to the affected blocks and turning «исправлено» or «принят риск» as the visitor decides. Release becomes a moment (proof signed, stamp, the page goes live), then the finale. Use plain words instead of the jargon chips (model/measured stays as provenance, not as headings).
- **Finale:** a personalised headline (what you built and what you chose), recap cards that rise in sequence, the reasons from the shared file, and the duration block reduced to one honest sentence linking to AI Workflow.
- **Shell:** «Глава N из 5» in the header.

**Verification before the next candidate:** a real first-time visitor walkthrough (not an automated test), screenshots and a screen recording at 1366×768 and 375×812, then my independent review of the exact commit.
