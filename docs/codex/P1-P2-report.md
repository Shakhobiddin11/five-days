# Phase 1 and Phase 2 review

Branch `p1-p2-engine-preview` starts at `8cddd0e`, the Phase 0 merge. The owner-reported deployment and Samsung Android visual inspection are recorded in `AI_WORKLOG.md` as `s-2026-12-02-11`. The owner reported that the homepage, Days 1–5, AI Workflow and Stack rendered correctly with no visible overlap. [Owner report](../prompts/s-2026-12-02-11.md)

## Phase 1 acceptance

The scenario contains 12 typed features, five quality layers, the 30-hour model budget, and a neutral featured-case placeholder. Zod validates the catalogue and bounded URL state. The reducer and selectors implement choices, budget accounting, approval gates, latent and active defects, normalized downstream state, predicted findings, and the five specified presets. `MY_WEEK` is a feasible placeholder.

The React provider restores `v1` hash state, uses replacement for edits within a stage and pushes entries for stage changes. The codec preserves unrelated opaque query fields, uses stable short keys and sorted indexes, rejects invalid saved state, and falls back to a fresh run. The development playground gives the state and findings as JSON. [State screenshot](../screenshots/p1-run-debug-desktop-1280.png)

| Invariant | Measured result                                                                                                    |
| --------- | ------------------------------------------------------------------------------------------------------------------ |
| B1        | Minimum all-in build and quality cost is 31 h.                                                                     |
| B2        | `BALANCED_CLEAN` costs 28 h and has zero findings.                                                                 |
| B3        | All-self mandatory features plus the two cheapest extras and design cost 26 h.                                     |
| B4        | Skipping review on mandatory AI work produces six defect findings across all 32 quality subsets.                   |
| B5        | The valid `MY_WEEK` placeholder costs 28 h.                                                                        |
| B6        | For `stack` and `share`, self and AI with review each cost 1 h. Every other feature is cheaper with AI and review. |

The test set enumerates all 64 optional scopes and three executor strategies. The clean-run search also considers all 32 quality-layer subsets. Unit tests cover the actions, normalization, gates, fixes, scenario schemas and versioned URL round-trips. The URL codec's maximum-field test verifies the full share URL stays below 1,000 characters.

## Phase 2 acceptance

The preview renders four stages, 14 blocks, five CSS quality layers and 12 source-tagged model defects. The visual preview is inert and hidden from assistive technology, with a separate live text summary. Container queries use the fixed logical frame width while the frame scales to the available space. The dev route is `/#/dev/preview`.

| Capture                      | View                                                                                                                                |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Empty and wireframe          | [Empty at 1280 px](../screenshots/p2-empty-desktop-1280.png) · [Wireframe at 1280 px](../screenshots/p2-wireframe-desktop-1280.png) |
| Content                      | [Content at 1280 px](../screenshots/p2-content-desktop-1280.png)                                                                    |
| Assembled, clean             | [Desktop at 1280 px](../screenshots/p2-clean-desktop-1280.png) · [Phone at 375 px](../screenshots/p2-clean-phone-375.png)           |
| Assembled, simulated defects | [Phone at 375 px](../screenshots/p2-model-defects-phone-375.png)                                                                    |

Chromium measured 1,280 px of logical desktop content and 375 px of clean phone content. In the captured defect example, phone content scrolled to 436 px within its 375 px logical frame. The containing page still measured 320 px at a 320 px viewport. Browser tests also measured the 18 × 18 px target and verified the modeled missing alt text and accessible name. These are Phase 2 preview checks. The production quality scan belongs to Phase 4.

Vite excludes the playground and preview chunks from the production build. Production keeps the Phase 0 navigation shell and opaque run-query preservation. Phase 3 owns the production journey wiring, route guards, preview dock and sheet. The GitHub and worklog entries in the Phase 0 menu now use their real URLs. Access follows repository permissions.

## Local checks

The final clean check chain exited 0:

```text
$ npm ci
added 353 packages, and audited 354 packages in 34s
found 0 vulnerabilities

$ npm run typecheck
> tsc -b --noEmit

$ npm run lint
> eslint .

$ npm test
 Test Files  6 passed (6)
      Tests  92 passed (92)

$ npm run scan:secrets
secrets: 83 tracked text files scanned, 0 matches

$ npm run build
vite v8.4.1 building client environment for production...
✓ 35 modules transformed.
✓ built in 681ms

$ npm run e2e
26 passed (44.4s)

$ npx prettier --check .
All matched files use Prettier code style!
```

A separate scan of `dist` found no playground route, controls or preview markers. The Phase 0 specification and archived prompts have empty diffs against `main`.

The submission gate still exits 1 with the expected placeholders:

```text
PASS LINKS.github must not be null
PASS LINKS.worklog must not be null
PASS LINKS.site must not be null
FAIL FEATURED_CASE must reference real evidence
FAIL MY_WEEK is still a placeholder
FAIL evidence parsing not implemented (P6)
submission: 3 failed checks
validate:submission exit=1
```

## Decisions and review

- D-029 records the deployment and exact scope of the owner's phone check.
- D-030 records the development-only boundary, Zod dependency and URL history policy.
- D-031 records why the featured case, `MY_WEEK` and preview defects remain model fixtures.

Use the branch as the review surface for P1 and P2. The independent review and owner acceptance are pending.

## Proposed worklog entries

`s-2026-12-02-11` is already in the canonical worklog because the owner confirmed that activity. The two entries below are drafts for owner review.

```worklog
id: s-2026-12-02-12
date: 2026-12-02
durationMin: null
estimated: false
phase: engine
actor: codex
model: "gpt-6.2-sol"
extensions: ["Codex collaboration agents", "Codex app MCP (running summary)"]
task: "Implement typed scenario content, deterministic simulation and URL-backed run state for Phase 1"
context: "SPEC.md sections 3–5, 8 and 12, DECISIONS.md, and the owner's P1–P2 instructions. Agents implemented the pure engine and the scenario/schema/balance tests under separate file ownership. Codex integrated the URL codec, provider and final validation."
prompt: "See the owner's archived Phase 1–2 instructions."
promptFile: "docs/prompts/s-2026-12-02-11.md"
key: true
outcome: "Built the scenario, model budget, gated reducer, normalization, selectors, presets and a bounded v1 hash codec. All six balance invariants passed, including a 28-hour clean run and a 31-hour minimum all-in plan."
aiErrors: []
myChanges: ["The owner supplied the approved scope and confirmed the P0 deployment separately."]
verification: ["scenario schemas", "reducer and normalization tests", "exhaustive balance tests", "URL round-trip and corruption tests", "desktop and mobile Chromium URL history and reload coverage"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: ["7481bdf"]
provenance: real
```

```worklog
id: s-2026-12-02-13
date: 2026-12-02
durationMin: null
estimated: false
phase: preview
actor: codex
model: "gpt-6.2-sol"
extensions: ["Codex collaboration agents", "Codex app MCP (running summary)"]
task: "Implement the development-only self-assembling preview and verify its responsive frames"
context: "SPEC.md sections 5–7 and 12. A preview agent owned src/preview while Codex integrated the playground and captured Chromium screenshots."
prompt: "See the owner's archived Phase 1–2 instructions."
promptFile: "docs/prompts/s-2026-12-02-11.md"
key: true
outcome: "Built and verified four stages, 14 blocks, five layers, all 12 modeled defects, and scaled 375 px phone and 1280 px desktop frames. Added a live summary and preserved the production Phase 0 shell. Captured seven milestone screenshots."
aiErrors:
  - "Initially used camel case in a JSX data attribute and wrote frame dimensions synchronously from ResizeObserver. Corrected the attribute and scheduled the observer update for the next frame."
  - "Initially measured offsetWidth and offsetHeight through a locator that TypeScript also allowed to be an SVG element. Narrowed the test measurements to the HTML elements that own the frame geometry."
myChanges: []
verification: ["Chromium dev playground and Phase 0 regressions", "logical device frame measurements", "modeled overflow and core DOM defect checks", "inert preview and live status", "production route exclusion", "visual inspection of captured screenshots"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: ["5d74227", "aaea907"]
provenance: real
```
