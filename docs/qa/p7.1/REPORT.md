# P7.1 — AI Workflow, Stack and evidence presentation (Claude Code)

Branch `claude/p7.1-workflow-stack` from the PR #7 candidate `2e0f954`. File ownership was agreed in the coordination comment on PR #7 ([#issuecomment-7357946946](https://github.com/Shakhobiddin11/five-days/pull/7#issuecomment-7357946946)). No journey, preview, finale, shell, global-style or evidence-source file was changed.

## What changed

### Stack (`#/stack`)

- **Layout defect fixed at the root.** The old grid (`1fr` + 340 px sidebar + 15 rem term column) sat inside the 58% shell column; the description column collapsed to one character and `overflow-wrap: anywhere` stacked the letters vertically. The page now lays out by its **own width** (CSS container queries), so it is readable both in the current narrow column and in the full-width shell Codex will ship.
- **Six categories** (owner's P7.1 brief): Frontend и архитектура · Состояние и хранение · Тесты и качество · AI-инструменты и процесс · Хостинг и деплой · Безопасность и доказательства. Every SPEC §3.10 topic is still present (a test checks each one, including «Backend и база данных — нет»).
- Each technology now says **what it does** and **why it was chosen**; packages are shown as chips and still checked against `package.json`.
- **«Архитектура в цифрах»**: 0 servers/databases, 5 browser packages, 0 third-party requests (CSP), 0 runtime LLM calls. A test checks the package count against `package.json` and the CSP against `vercel.json`.
- **«Сознательно не использовал»** is now a full-width section with a lead on deliberate restraint; each of the eight items says what does the job instead.

### AI Workflow (`#/workflow`)

- **«За минуту» overview** before the ten assignment items:
  - four role cards (me, ChatGPT, Claude Code, Codex) with what each did; my card states that the log contains my decisions, approvals, deployment and phone check — not code changes;
  - the five-step task loop (task → implementation → independent review → fix and re-check → my decision);
  - **three real stories** retold from the log, each step naming its session, with РЕАЛЬНО stamps and commit/prompt links: the Back-button bug (s-07 → s-08 `19b53ce` → s-09), the spec reviewed before code (s-04 → s-05), and Codex reviewing Claude Code (s-55 → s-56 `ee3e097` → s-57);
  - real counts (sessions, review sessions, AI errors, decisions) and the measured 832/0 DOM sweep (s-18). Unknown time and tokens are one honest line, not empty tiles.
- **Progressive disclosure**: phase summary, work split, all AI errors and the long session list are folded; the timeline shows 8 sessions and «Показать все N сессий» (filters always show every match; focus moves to the first new session).
- **Attribution**: «Что я изменил сам» → «Что я сделал сам», with the note that by the log the code was written by AI tools and my entries are decisions, approvals, deployment and manual checks.
- **Localization**: Russian titles for all 32 sessions, Russian first-person versions of all 11 owner entries, Russian extension descriptions and plan table. Every original stays beside its translation, marked «Оригинал» and `lang="en"`.
- **Normalization**: `Claude Opus 5.5 (claude-opus-5-5)` = `Claude Opus 5.5` (both Claude Code); `Codex collaboration agent` = `…agents`. Display-only; `AI_WORKLOG.md` is unchanged. A test confirms each merged spelling belongs to one actor.

## Integrity guarantees (tests)

`src/workflow/display.test.ts` runs against the real `AI_WORKLOG.md`:

- every session has a Russian title, and no title exists for an unrecorded session;
- every owner entry has exactly one translation, in order, and none is phrased as a code change;
- every story step exists, has the stated actor (owner steps must retell a recorded owner entry), and every commit named is recorded in that session;
- the 832/288 figures are in s-18's recorded outcome;
- every recorded extension has a Russian description; every text cell of the §2 plan table is localized.

**Integration note for Codex:** a new worklog session (for example my four proposed blocks below) needs a Russian title in `SESSION_TITLE_RU`, and any new `myChanges` need a line in `OWNER_ENTRY_RU`. The test fails with the missing id, by design.

## Requests to Codex (shared files)

1. `src/App.tsx:95` — add `workflow` and `stack` to `fullWidth`. Both pages are built for it (width capped by `width: min(100%, …)` because `.layoutFull .main > section` resets `max-width`).
2. If a shared provenance component lands, I will switch Workflow's `.realBadge` to it at integration.

## Owner items (not filled by me)

- ChatGPT's concept, product-strategy and UX-assessment work is **not in the worklog** (only the s-04 spec review is). Add sessions if it should appear; the page shows only what is recorded.
- Durations and token usage remain unknown.

## Verification

See the PR description for the exact numbers of this run.

## Screenshots

`*-full` images simulate the full-width shell by hiding the preview in the browser; `*-current-shell` is the page as it renders on `2e0f954`'s shell today.
