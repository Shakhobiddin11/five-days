# AI Worklog — FIVE DAYS

> Format: SPEC.md §10. The `worklog` blocks in §9 are parsed at build time.
> Rule: log during or right after each session. Unknown → `null` / `unavailable`. Never reconstruct or invent.

## 1. Итог

_To be written at the end._

## 2. Этапы и время

| Phase | Planned, h | Actual, h |
|---|---|---|
| concept + spec | — | TODO |
| setup | 2 | |
| content + engine | 4 | |
| preview | 5 | |
| screens (days 1–2) | 4 | |
| days 3–5 + QA checks | 5 | |
| release + finale | 3 | |
| evidence + workflow + stack | 3 | |
| polish + testing + release | 4 | |

## 3. Распределение работы

_Me / ChatGPT / Codex / Claude Code. Fill as work happens._

## 4. Как я формировал контекст

_SPEC.md and DECISIONS.md are the shared context for all AI tools. Describe how each tool received context._

## 5. Ключевые промпты

_Sessions with `key: true`._

## 6. Ошибки AI и мои исправления

## 7. Как проверял

## 8. Что улучшил бы дальше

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
