# Phase 5 release and finale

The `p5-release-finale` branch starts from PR #4 at `7425ce4`. It covers SPEC §3.7–3.8 and the Phase 5 checkpoint. The [file ownership handoff](https://github.com/Shakhobiddin11/five-days/pull/4#issuecomment-7351257066) establishes the interface with Claude Code's parallel P6 work.

## Release and finale

- The desktop preview and mobile sheet expand to the full viewport in 700 ms. Reduced motion uses a 200 ms fade. A standalone release URL without a captured source uses the same fade. Route completion replaces the transient history entry.
- The finale renders the visitor's shipped features, quality layers, and accepted risks. Shared links restore the same run in another tab. The Clipboard API failure path exposes a selected, read-only canonical URL. Start over clears the run while preserving unrelated hash fields.
- The three reason cards connect the visitor's scope, delegation, reviews, and quality choices to the recorded product decisions, independent review, and browser measurements.

## Evidence boundary

The actual-week UI reads the generated `sessions` and `decisions` arrays when available. It excludes unknown and estimated durations and uses explicit structured `feature` and `kept` decisions with a known worklog reference. The current generated file is empty, so the page shows actual durations and decisions as unavailable. It cites three genuine mistakes from the worklog snapshot. The time mapping stays local to the finale until P6 supplies the canonical evidence module.

Native Web Animations handles the single release transition. The existing duration tokens, stylesheet, history behavior, and reduced-motion preference suffice for this interaction.

The existing ink and paper combinations used for finale text measured 16.18:1 for ink on paper, 7.93:1 for secondary ink on paper, and 7.24:1 for secondary ink on tinted paper. The dark signal on paper measured 5.67:1. Evidence labels use the same paper-on-ink text colors.

## Local verification

The clean install, typecheck, lint, formatting, secret scan, production build and diff checks passed. Vitest passed 184 tests. Playwright passed 40 tests across desktop and mobile Chromium, including the six P5 cases. The final screenshots used the built app, which had no horizontal scrolling at 320, 375 and 1280 px.

The strict submission validator exited 1 for the same three deferred items: real featured-case evidence, the `MY_WEEK` placeholder, and the build-time evidence parser.

## Screenshots

- [Desktop finale at 1280 px](../screenshots/p5-finale-desktop-1280.png)
- [Phone finale at 375 px](../screenshots/p5-finale-phone-375.png)
- [Evidence-linked reason cards and actions](../screenshots/p5-reasons-desktop-1280.png)

## Proposed worklog entry

The canonical worklog can take this entry after the parallel reviews. No P6 files or shared evidence records are edited in this branch.

```worklog
id: s-2026-12-02-50
date: 2026-12-02
durationMin: null
estimated: false
phase: release
actor: codex
model: "gpt-6.2-sol"
extensions: ["Codex collaboration agents", "Codex app MCP (running summary)"]
task: "Implement Phase 5 on a separate branch from PR #4"
context: "SPEC sections 3.7–3.8, 8 and 11. Codex agents owned the release transition, week comparison and browser cases. Codex connected them to the production run, designed the finale and implemented sharing. Claude Code retained the P6 pipeline and real-week evidence."
prompt: "Implement the complete release and finale experience according to SPEC.md, including the three reasons to hire me, personalized outcomes, week comparison and result sharing."
promptFile: null
key: true
outcome: "The result includes the full-screen release, deterministic recap, inert final preview, optional feature decisions, known risks, hours comparison, verified receipts, CTA links and clipboard fallback. Until P6 provides the missing records, the comparison shows unavailable actual durations and decisions."
aiErrors: ["The desktop shell's section cap narrowed the release animation to 680 px. Chromium confirmed that the source preview was visible and identified the capped destination. Added the full-width shell override and a fullscreen assertion."]
myChanges: []
verification: ["184 local unit tests", "40 local desktop and mobile Chromium tests", "clean journey built through the UI", "700 ms fullscreen release and 200 ms reduced-motion path", "canonical link replay and rejected clipboard fallback", "viewport and contrast measurements"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: ["9dea0e5"]
provenance: real
```
