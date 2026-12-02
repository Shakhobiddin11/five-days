# AI Worklog — FIVE DAYS

> Format: SPEC.md §10. The `worklog` blocks in §9 are parsed at build time.
> Rule: log during or right after each session. Unknown → `null` / `unavailable`. Never reconstruct or invent.

## 1. Итог

**Phase 0 — реализация одобрена.** Codex собрал каркас приложения, Claude Code независимо проверил PR, Codex внёс четыре согласованные поправки. Владелец передал итоговый вердикт Claude Code по `916ac13` и одобрил закрытие реализации Phase 0. [Отчёт о реализации](docs/codex/P0-report.md) · [Отчёт об исправлениях](docs/codex/P0-fixes-report.md) · [Подтверждение владельца](docs/prompts/s-2026-12-02-10.md)

## 2. Этапы и время

| Phase | Planned, h | Actual, h |
|---|---|---|
| concept + spec | — | TODO |
| setup | 2 | Нет данных |
| content + engine | 4 | |
| preview | 5 | |
| screens (days 1–2) | 4 | |
| days 3–5 + QA checks | 5 | |
| release + finale | 3 | |
| evidence + workflow + stack | 3 | |
| polish + testing + release | 4 | |

## 3. Распределение работы

В Phase 0 Codex реализовал каркас, внёс исправления и проверил локальные и серверные сборки. Claude Code провёл первичное ревью и повторную проверку. Владелец утвердил объём исправлений, передал итоговый вердикт и одобрил слияние. Работа ChatGPT над спецификацией описана в более ранних записях.

## 4. Как я формировал контекст

Контекст реализации: `SPEC.md`, `DECISIONS.md`, этот журнал и исходный промпт Phase 0. Ревью касалось PR #1 на `0055f5f`. Задание на исправления сохранило обнаруженные проблемы, ограничения и критерии проверки. Повторное ревью касалось `916ac13`.

## 5. Ключевые промпты

- [Исходное задание Codex](docs/codex/P0-prompt.md) — `s-2026-12-02-06`.
- [Задание на исправления от Claude Code](docs/codex/P0-fixes-prompt.md) — результат ревью `s-2026-12-02-07` и вход для Codex `s-2026-12-02-08`. Оригинальный запрос, отправленный Claude Code, недоступен.
- [Сообщение владельца с итоговым вердиктом и задачей на закрытие Phase 0](docs/prompts/s-2026-12-02-10.md) — источник для `s-2026-12-02-09` и вход для `s-2026-12-02-10`. Подробный лог и исходный запрос на повторную проверку недоступны.

## 6. Ошибки AI и мои исправления

В первой реализации Codex ошибся в путях к подмножествам шрифта и в поведении клавиатурного фокуса меню. Ошибки исправлены после проверок. Независимое ревью обнаружило ещё один пользовательский дефект: после выпуска кнопка «Назад» возвращала на редирект вместо Дня 5. Codex воспроизвёл дефект в четырёх тестах Chromium и изменил редирект. Владелец утвердил задачи на исправление. [Первый отчёт](docs/codex/P0-report.md) · [Отчёт об исправлениях](docs/codex/P0-fixes-report.md)

## 7. Как проверял

Codex проверил чистую установку, типы, линтер, поиск секретов, сборку, CSP и браузерные сценарии Chromium. После исправлений локально и в GitHub Actions прошли 46 модульных и 18 браузерных тестов. Отдельная проверка `validate:submission` вернула код 1 с шестью ожидаемыми причинами. Независимый итоговый вердикт Claude Code записан со слов владельца. [GitHub Actions на `916ac13`](https://github.com/Shakhobiddin11/five-days/actions/runs/46896799903) · [Сообщение владельца](docs/prompts/s-2026-12-02-10.md)

Владелец подтвердил развёртывание Phase 0 на Vercel. На своём телефоне Samsung с Android он проверил отображение главной, дней 1–5, AI Workflow и «Стек». На этих экранах он не увидел наложений. [Продакшен Phase 0](https://five-days-rho.vercel.app) · [Сообщение владельца](docs/prompts/s-2026-12-02-11.md)

## 8. Что улучшил бы дальше

Сохранять входные промпты, логи и фактическую длительность независимых проверок сразу после сессии. Для Phase 0 фактическая длительность и расход токенов недоступны.

## 9. Журнал сессий

<!-- TODO (owner): add the ChatGPT sessions from 2026-12-02 (concept discussion and review of Claude's proposals) as separate blocks. -->
<!-- TODO (owner): fill in durationMin, or leave null if unknown. Save full prompts to docs/prompts/ (export the Claude Code transcript; redact personal data). -->

```worklog
id: s-2026-12-02-01
date: 2026-12-02
durationMin: null
estimated: false
phase: concept
actor: claude-code
model: "Claude Opus 5.5 (claude-opus-5-5)"
extensions: []
task: "Analyse the MOX assignment as a hiring manager; propose 8–10 concepts; score them; recommend one; plan AI-tool collaboration"
context: "Full assignment text (RU), my background, constraints (5 days, free hosting, honest worklog), pasted as one prompt"
prompt: "See docs/prompts/s-2026-12-02-01.md (verbatim, to add)"
promptFile: "docs/prompts/s-2026-12-02-01.md"
key: true
outcome: "9 concepts with a weighted scoring table; top 3 = Ship It in 5 Days, Self-Assembling Site, Rewind; recommended Ship It with the self-assembling preview as payoff"
aiErrors:
  - "The scoring weights and scores are the model's own judgment, not data; treated as input, not a verdict"
  - "Flagged that *.vercel.app may be blocked in Russia but could not verify it; kept as a risk to check, not a fact"
myChanges:
  - "TODO (owner): what I changed or decided after discussing with ChatGPT"
verification: ["discussion with ChatGPT", "own judgment"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: []
provenance: real
```

```worklog
id: s-2026-12-02-02
date: 2026-12-02
durationMin: null
estimated: false
phase: concept
actor: claude-code
model: "Claude Opus 5.5 (claude-opus-5-5)"
extensions: []
task: "Critically refine the combined concept: journey, screens, mechanics, visual direction, preview, evidence, MVP, counter-arguments, 30 h plan"
context: "Previous session plus the decision to combine Ship It in 5 Days + Self-Assembling Site"
prompt: "See docs/prompts/s-2026-12-02-02.md (verbatim, to add)"
promptFile: "docs/prompts/s-2026-12-02-02.md"
key: true
outcome: "Reframed from a decision quiz to manipulation-based mechanics; deterministic failure modes; real DOM pre-flight checks; no scores; production-journal visual direction"
aiErrors: []
myChanges:
  - "TODO (owner): decisions approved together with ChatGPT (see DECISIONS.md D-002..D-006)"
verification: ["review with ChatGPT"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: []
provenance: real
```

```worklog
id: s-2026-12-02-03
date: 2026-12-02
durationMin: null
estimated: false
phase: spec
actor: claude-code
model: "Claude Opus 5.5 (claude-opus-5-5)"
extensions: ["Claude desktop app: session usage tool (to read the context-window size)"]
task: "Write an implementation-ready, self-contained SPEC.md for Codex; seed DECISIONS.md and this worklog"
context: "Both previous sessions plus the approved decision list"
prompt: "See docs/prompts/s-2026-12-02-03.md (verbatim, to add)"
promptFile: "docs/prompts/s-2026-12-02-03.md"
key: true
outcome: "SPEC.md v1.0 (15 sections), DECISIONS.md D-001..D-010, this worklog skeleton"
aiErrors:
  - "First draft of the scenario hour numbers contradicted its own balance invariants: B6 required ≥2 'self is reasonable' features but none qualified, and B4 described an over-budget run as a test preset. Found by Claude in self-review before handing over; numbers for stack/share and the B4 wording were corrected"
myChanges:
  - "TODO (owner): review SPEC.md and record what I changed"
verification: ["Claude self-review of the hour arithmetic against §8.2", "owner review (TODO)"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: []
provenance: real
# Note: when this session started, the desktop app reported a context window of ~119.6k tokens.
# That is the size of the conversation context, not total token spend, so `tokens` stays unavailable.
```

```worklog
id: s-2026-12-02-04
date: 2026-12-02
durationMin: null
estimated: false
phase: spec
actor: chatgpt
model: null   # TODO (owner): exact ChatGPT model name if shown
extensions: []
task: "Independent review of SPEC.md v1.0, DECISIONS.md and AI_WORKLOG.md before implementation"
context: "The three documents produced by Claude Code in s-2026-12-02-03"
prompt: "TODO (owner): paste or save the review prompt to docs/prompts/s-2026-12-02-04.md"
promptFile: "docs/prompts/s-2026-12-02-04.md"
key: true
outcome: "Approved the concept and architecture with 10 corrections (→ D-011..D-020)"
aiErrors:
  - "Found in Claude's spec: strict build guards would have blocked the Phase 0 deployment"
  - "Found in Claude's spec: phase checkpoints didn't match the cumulative phase hours"
  - "Found in Claude's spec: fixing a missing layer could be charged twice"
  - "Found in Claude's spec: worklog schema mixed `actor` and `tool`"
  - "Found in Claude's spec: cutting optional comparison/share in the simulation conflicted with the real app always having them"
myChanges:
  - "Owner reviewed the corrections, approved them, and forwarded them to Claude Code"
verification: ["cross-model review (ChatGPT reviewing Claude's output)"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: []
provenance: real
```

```worklog
id: s-2026-12-02-05
date: 2026-12-02
durationMin: null
estimated: false
phase: spec
actor: claude-code
model: "Claude Opus 5.5 (claude-opus-5-5)"
extensions: []
task: "Apply the 10 review corrections to SPEC.md (→ v1.1), append D-011..D-020, log the review, write the Phase 0 prompt for Codex"
context: "SPEC.md v1.0, DECISIONS.md, AI_WORKLOG.md, the owner's correction list"
prompt: "TODO (owner): save the verbatim prompt to docs/prompts/s-2026-12-02-05.md"
promptFile: "docs/prompts/s-2026-12-02-05.md"
key: false
outcome: "SPEC v1.1; balance numbers recomputed after making comparison/share mandatory (B1–B6 still hold on paper); docs/codex/P0-prompt.md"
aiErrors: []
myChanges:
  - "None yet: the corrections were written by Claude Code from the owner-approved list. TODO (owner): record any edits after reviewing v1.1"
verification: ["Claude re-checked hour arithmetic and cross-references", "owner review (TODO)"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: []
provenance: real
```

```worklog
id: s-2026-12-02-06
date: 2026-12-02
durationMin: null
estimated: false
phase: setup
actor: codex
model: null
extensions: ["Sites skill (local workflow)", "Codex app MCP (running summary)"]
task: "Execute the Phase 0 foundation and report actual checks for owner approval"
context: "SPEC.md v1.1, DECISIONS.md, AI_WORKLOG.md and docs/codex/P0-prompt.md. The initial workspace contained only planning documents. The contemporaneous implementation record is docs/codex/P0-report.md."
prompt: |
  Read SPEC.md, DECISIONS.md, AI_WORKLOG.md and docs/codex/P0-prompt.md in full.

  Execute Phase 0 strictly according to P0-prompt.md.

  Do not implement subsequent phases. Run the required checks and report actual results, any deviations, unresolved issues and a proposed AI worklog entry.

  Stop after completing Phase 0 and wait for my approval.
promptFile: "docs/codex/P0-prompt.md"
key: true
outcome: "Built the Phase 0 shell, opaque hash router, local fonts, evidence and validation scaffolding, secret scan, README and CI. The initial local suite passed 46 unit tests and 14 Chromium tests. The strict submission check exited 1 for the six expected omissions. Saved viewport screenshots and the implementation report."
aiErrors:
  - "Used unsupported Onest subset CSS paths. The implementation then referenced the installed Latin and Cyrillic font assets directly."
  - "Assumed native dialog focus containment would wrap Tab within menu controls. Two browser tests failed until the menu wrapped focus explicitly."
  - "Used an obsolete esbuild option and omitted a JSON import attribute. Corrected both Vite configuration warnings."
  - "Programmatic heading focus showed an unwanted outline. Preserved the focus ring on interactive controls."
  - "Started preview while E2E owned the port and invoked validation while npm ci was replacing dependencies. Reran both after their prerequisites."
  - "Initially treated sandbox GitHub authentication failure as definitive. D-027 records the successful network-enabled check."
myChanges: []
verification: ["clean install and core checks", "46 unit tests", "14 desktop and mobile Chromium tests", "CSP, keyboard, layout and reduced-motion checks", "submission validation exit 1", "visual inspection at five widths", "docs/codex/P0-report.md"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: ["60b917b", "83e53e1", "02de990", "2951c5e", "920371b", "4d3f11a", "9aced24"]
provenance: real
```

```worklog
id: s-2026-12-02-07
date: 2026-12-02
durationMin: null
estimated: false
phase: testing
actor: claude-code
model: null
extensions: null
task: "Independently review Phase 0 on PR #1 at 0055f5f"
context: "The owner identified Claude Code as the reviewer. Its available review output is docs/codex/P0-fixes-prompt.md, which is the correction prompt for Codex. The original input to Claude Code and the full review transcript are unavailable."
prompt: null
promptFile: null
key: false
outcome: "The review identified a Back navigation loop after Release, a failed submission check despite an allowed job failure, duplicate CI runs, and stale repository status in the decision log. The owner approved those four corrections. Other suggestions were deferred."
aiErrors: []
myChanges: ["The owner approved the four-item scope and supplied Claude Code's correction brief to Codex."]
verification: ["Chromium reproduction described in the correction brief", "docs/codex/P0-fixes-prompt.md"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: []
provenance: real
```

```worklog
id: s-2026-12-02-08
date: 2026-12-02
durationMin: null
estimated: false
phase: setup
actor: codex
model: "gpt-6.2-sol"
extensions: ["Codex collaboration agent", "Codex app MCP (running summary)", "Computer Use skill (browser verification attempt)"]
task: "Apply Claude Code's four approved Phase 0 corrections on the existing branch and PR"
context: "Started from PR #1 at 0055f5f and used the review brief plus the listed specification, decisions, report and source files."
prompt: "See the exact review correction prompt in docs/codex/P0-fixes-prompt.md."
promptFile: "docs/codex/P0-fixes-prompt.md"
key: true
outcome: "Fixed Back and Forward after release, made the submission check green while preserving strict validation, revised CI triggers and permissions, and appended D-028. The four new Chromium cases failed before the fix and passed afterward. Local and hosted verification passed 46 unit tests and 18 Chromium tests. Each push triggered one pull_request run. The browser runtime could not open the rendered job summary, so the checklist was verified from the hosted step logs and locally generated Markdown."
aiErrors: []
myChanges: []
verification: ["four Chromium failures reproduced before the fix", "clean local check chain", "Prettier", "submission validation exit 1", "protected-file and prompt hash checks", "hosted pull_request runs 46896250740 and 46896799903", "docs/codex/P0-fixes-report.md"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: ["19b53ce", "c153a3e", "f6b4f30", "2ab25fb", "916ac13"]
provenance: real
```

```worklog
id: s-2026-12-02-09
date: 2026-12-02
durationMin: null
estimated: false
phase: testing
actor: claude-code
model: null
extensions: null
task: "Independently verify the four Phase 0 corrections at 916ac13"
context: "The available evidence is the owner's verbatim report in docs/prompts/s-2026-12-02-10.md. The original reviewer input, transcript, and individual Claude Code check logs are unavailable."
prompt: null
promptFile: null
key: false
outcome: "Owner-reported Claude Code verdict: APPROVED. All checks passed, and no new regressions were found."
aiErrors: []
myChanges: ["The owner relayed Claude Code's verdict and approved closing Phase 0 implementation."]
verification: ["owner report of independent Claude Code verification on 916ac13"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: []
provenance: real
```

```worklog
id: s-2026-12-02-10
date: 2026-12-02
durationMin: null
estimated: false
phase: release
actor: codex
model: "gpt-6.2-sol"
extensions: ["Codex collaboration agent", "Codex app MCP (running summary)"]
task: "Consolidate Phase 0 evidence and close the approved PR after verifying CI"
context: "The owner approved closure after Claude Code's final review of 916ac13. Original Phase 0 instructions, the review brief, both reports and the linked GitHub Actions runs were available."
prompt: "See the owner's archived approval and closeout instructions."
promptFile: "docs/prompts/s-2026-12-02-10.md"
key: true
outcome: "Consolidated the implementation, independent review, corrections and final verification records. Archived the owner's approval and linked the Phase 0 decision records to their evidence."
aiErrors: []
myChanges: ["The owner authorized merging after local and hosted verification of the documentation updates."]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: []
provenance: real
```

```worklog
id: s-2026-12-02-11
date: 2026-12-02
durationMin: null
estimated: false
phase: release
actor: me
model: null
extensions: []
task: "Deploy Phase 0 to production and manually inspect the screens on a Samsung Android phone"
context: "The owner reported the deployment and the scope of the real-phone check in docs/prompts/s-2026-12-02-11.md."
prompt: null
promptFile: null
key: false
outcome: "The owner reported a successful Phase 0 production deployment at https://five-days-rho.vercel.app. On their Samsung Android phone, the homepage, Days 1–5, AI Workflow and Stack rendered correctly, with no visible layout overlap."
aiErrors: []
myChanges: ["The owner deployed Phase 0 and performed the manual checks described above."]
verification: ["owner report of real-device visual inspection of the deployed Phase 0 screens"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: []
provenance: real
```
