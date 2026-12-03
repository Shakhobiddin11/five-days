# P7.2 — AI Workflow, Stack and evidence presentation (Claude Code)

Branch `claude/p7.2-workflow-stack` starts from the reviewed candidate `c8bd6cb`. File ownership was agreed on PR #7 ([comment](https://github.com/Shakhobiddin11/five-days/pull/7#issuecomment-7360681219)). This branch changes nothing in the journey, finale, preview, shell, global styles, the shared `Provenance` component, `AI_WORKLOG.md`, `DECISIONS.md` or `docs/prompts/*`.

The page design is unchanged: same palette, typography and editorial style. The changes are selective.

## AI Workflow

- **«За минуту» starts on the first screen.**
  - The page intro is compact: a smaller title, and the source note in one strip.
  - Vertical spacing between sections is tighter.
  - At 1366×768 the overview heading and the role cards begin above the fold. An e2e test now checks this.
- **The owner's role is stated confidently, and attribution is unchanged.**
  - The role card reads «Я — продукт, координация и приёмка». It lists tasks, product decisions, coordination of AI tools, acceptance, deploy and manual testing, with «Реализацию кода выполняли Codex и Claude Code.» stated as a plain fact.
  - Section 08 opens with the owner's statement. A new «Что входит в мою работу» grid has five responsibilities. Each names the sessions that record it: an owner session or an owner entry in an AI session. `display.test.ts` checks every reference against the real log.
  - The session field «Мои правки» is now «Мои решения», and the filter is «С моим решением». The owner's entries were never code changes.
- **Concept work is attributed to both tools, from the evidence.**
  - Claude Code proposed and scored nine concepts, refined the chosen one and wrote SPEC.md (s-01..s-03).
  - ChatGPT discussed the MOX brief and concept options with the owner, contributed to developing FIVE DAYS, and helped with product strategy, planning, UX analysis, creative direction and coordination (s-62..s-65, owner retrospectives).
  - The owner took part in choosing the concept, made the final product decisions, directed the work and approved the implementation.
  - Neither AI tool is presented as the sole author. The owner confirmed this attribution on 2026-12-03. A test ties the role texts to their records.

## Evidence presentation

- **Retrospective records are visibly marked.**
  - A card gets a «РЕТРОСПЕКТИВА» tag and an «Основа записи» line when the record itself says it is a retrospective or an owner's retelling, in its context or the label of a source.
  - The line distinguishes a retelling only from «дословно — только цитаты, отмеченные в источнике; остальное — пересказ».
  - Detection is read from each record, so future P7.2 records are labelled with no map to maintain.
  - The real log yields exactly s-62..s-65. A test confirms that s-09 (a verbatim report kept at the time) and s-60 (which only links a file named `owner-recap`) are not tagged.
- **Chronology.** Sessions are listed in the order they were recorded. Retrospective records describe earlier conversations whose exact time was not preserved, so a note above the timeline says this. Records are not reordered and no times are guessed.
- **Weak and redundant links.**
  - A source that is only a link now shows its label once, as the link. Before, the label appeared twice.
  - A link from inside the worklog to the whole `AI_WORKLOG.md` is shown as text, not as a source. The page header already links the journal once.
- Original quotes, Russian retellings, «нет данных» for duration and tokens, and the РЕАЛЬНО and ИЗМЕРЕНО В DOM badges are unchanged.

## Stack

- **The overclaim is gone.** «расхождение невозможно» now says what is true: the page is built from the journal, and tests check Russian retellings against the original records.
- **Tested viewports are stated accurately** as «Playwright (Chromium, 320–1920 px)»:
  - full journey at 1280 and 375 px;
  - every route at 320 and 375 px, with no horizontal scroll and 44 px targets;
  - intro and Stack from 320 to 1920 px.

  A new test fails if the Stack names a width that no browser test sets.

- **No backend, but real hosting.** «0 своих серверов, API и баз данных», and the Backend item says static hosting serves the built files. The Hosting group reads «Инфраструктура есть, но своего сервера нет». A test checks that there is no `api/` directory and that `vercel.json` defines no functions.
- **Readability.** Item names are bolder than their descriptions. A «Разделы стека» index with 44 px targets jumps to any group, or to «Сознательно не использовал», and moves focus to its heading. Spacing between groups is tighter. The full inventory and every explanation are kept.

## Verification

All checks ran locally on this branch, starting from `c8bd6cb`:

- `tsc -b`, ESLint and `prettier --check .`: clean.
- Unit tests: **279 passed, 1 skipped** (271 on `c8bd6cb`). New tests cover:
  - retrospective detection, synthetic and against the real log (exactly s-62..s-65);
  - single-label sources and no self-link to the worklog;
  - owner duties backed by recorded sessions;
  - concept wording tied to s-01 and s-62;
  - tested widths named by the Stack really being set in a browser test;
  - no `api/` directory or serverless functions;
  - the Stack group index moving focus.
- Secret scan: 0 matches. Strict submission validation: 0 failed checks.
- Build: 40 sessions, 51 decisions, 0 errors, 0 warnings.
- Playwright: 93 of 96 passed in the full run. Three mobile journey and preview specs failed under load (`smoke.spec.ts:21`, `smoke.spec.ts:80`, `preview-playground.spec.ts:68`). This branch doesn't touch those files, and all 18 tests in those two files passed when rerun alone. That matches the flakiness under load seen on `c8bd6cb`. The updated Workflow and Stack e2e specs passed in the full run.

## Screenshots

Captured from the production build with `docs/qa/p7.2/shots.mjs`:

| File                              | What it shows                                                |
| --------------------------------- | ------------------------------------------------------------ |
| `workflow-1366-first-screen.png`  | Compact intro; «За минуту» and the role cards above the fold |
| `workflow-1366-owner.png`         | Section 08: owner statement and «Что входит в мою работу»    |
| `workflow-1366-retrospective.png` | РЕТРОСПЕКТИВА tags and the «Основа записи» line on s-63      |
| `workflow-375-first-screen.png`   | Phone intro                                                  |
| `stack-1366-first-screen.png`     | Facts and the «Разделы стека» index                          |
| `stack-1366-hosting.png`          | Hosting group: infrastructure without a backend of its own   |
| `stack-375-first-screen.png`      | Phone layout of the facts and index                          |

## Open items for the owner and Codex

1. **Concept attribution: confirmed by the owner on 2026-12-03.** The Workflow role texts follow that confirmation. Codex archived a confirmation in `docs/prompts/p72-owner-direction.md` («Авторство концепции»).
2. **Record corrections approved by the owner: applied by Codex in `3b0bcf3`.** This branch's own commits don't edit records.
   - s-62: the verification link to `AI_WORKLOG.md` itself is removed.
   - s-66: `model: "Claude Opus 5.5 (claude-opus-5-5)"` is recorded. The owner approved this only if the model is verified for that exact session. It is verified: both of s-66's commits, `8d8a4d4` and `24fd94e`, carry the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
3. The worklog entry for this branch is a proposal in the PR description. `s-2026-12-02-67` and `-68` are now taken, so it is proposed as `s-2026-12-02-69`. Duration and tokens are `null`, because neither was measured.
