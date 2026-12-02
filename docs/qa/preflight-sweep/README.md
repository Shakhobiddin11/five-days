# Pre-flight reconciliation sweep, 2026-12-02

This is a real-browser check that every DOM finding the engine **predicts** is **measured** by the DOM checks with the expected source, and that nothing else is measured (SPEC §6.4 reconciliation). It was run by Claude Code during the PR #2 / PR #3 review. It verifies [`src/qa/PREVIEW_CONTRACT.md`](../../../src/qa/PREVIEW_CONTRACT.md) and is the starting point for P4's consistency e2e (SPEC §8.3).

All numbers below are copied from the raw result files in this folder. Nothing is estimated.

## Method

- **States:** 288 Day 5 states, each built directly as a `RunState` with `step: 'day5'`:
  - 3 optional-feature sets: none, all six, and `darkTheme` + `sound`; the mandatory features are always kept;
  - × 3 strategies: all self; all AI without review (featured case `skipped`); all AI reviewed (featured case `found`);
  - × all 32 combinations of the 5 quality layers.
- **Rendering:** each state is rendered with `<Preview state={previewState(state, device)} animate={false} showSummary={false} />`.
  - It is placed off-screen and unscaled, in a host 375 px (phone) or 1280 px (desktop) wide.
  - The checks run two animation frames later, with the `[data-preview]` element as root.
- **Checks:** phone runs all five DOM checks; desktop runs `contrast`, `altText` and `accessibleName`.
- **Mapping:** each violation's `data-source` becomes a finding key. `defect:X` stays `defect:X`, `layer:Y` becomes `missingLayer:Y`, and anything else is unexpected. The pair `(key, check)` is compared with the engine's `predictedFindings(state)` filtered to `detection: 'dom'`.
- **Runtime:** Vite dev server from a temporary detached checkout that merged both PR heads, driven by Playwright (desktop-chromium project).

## Results

| Run                    | PR #2     | PR #3     | Browser                         | States | Predicted DOM findings | Predicted, not measured | Measured, not predicted |
| ---------------------- | --------- | --------- | ------------------------------- | ------ | ---------------------- | ----------------------- | ----------------------- |
| Final (approved heads) | `81b1afc` | `0bb5524` | Chromium 159.0.8154.6           | 288    | 832                    | **0**                   | **0**                   |
| Earlier                | `a1de626` | `2afef15` | Chromium (version not recorded) | 288    | not recorded           | 48 states               | 32 states               |

**Final run, matched findings by key:** every predicted pair was measured.

| Finding                              | States |
| ------------------------------------ | ------ |
| `missingLayer:a11y` · contrast       | 144    |
| `missingLayer:mobile` · overflow     | 144    |
| `defect:comparison` · accessibleName | 96     |
| `defect:core` · overflow             | 96     |
| `defect:journey` · tapTarget         | 96     |
| `defect:stack` · altText             | 96     |
| `defect:workflow` · contrast         | 96     |
| `defect:darkTheme` · contrast        | 64     |

All 576 preview instances (288 × 2) had the expected width.

**Earlier run:**

- `defect:core|overflow` was predicted but not measured in all 48 unreviewed-AI states with the mobile layer off. The core strip sat inside the overflowing `.preview-document`, and the overflow check at the time reported only the outermost element.
- An unexpected `feature:core` overflow appeared in 32 unreviewed-AI states with the mobile layer on and header toggles present. The core strip widened the masthead's shared grid track, which stretched `.preview-header-toggles`.
- Fixed by PR #3 `d84587c` (independent overflow causes) and PR #2 `81b1afc` (mobile cause moved to `.preview-panels`, plus `minmax(0, 1fr)` grids). See the contract, §3.

## Files

| File                              | What it is                                                                                                                                                                                                      |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `2026-12-02-81b1afc-0bb5524.json` | Final run. `summary` plus one entry per state: `optional`, `strategy`, `layers`, `widths`, `predicted`, `measured`, `predictedNotMeasured`, `measuredNotPredicted`. This is the expected-findings table for P4. |
| `2026-12-02-a1de626-2afef15.json` | Earlier run, mismatching states only (`runs`, `problemCount`, `problems`). It was produced by an earlier version of the harness whose source was not kept.                                                      |
| `reviewHarness.tsx.txt`           | Harness used for the final run (copy to `src/dev/reviewHarness.tsx`).                                                                                                                                           |
| `sweep.spec.ts.txt`               | Playwright runner used for the final run (copy to `e2e/`; it writes `$SWEEP_OUT`).                                                                                                                              |

The harness files are stored as `.txt` so they aren't compiled or linted on branches without the P1/P2 engine and preview. They are review tools, not app code, and must not ship in the production bundle.

## Reproduce

On a checkout that contains both the engine/preview (P1/P2) and `src/qa/checks`:

```powershell
Copy-Item docs/qa/preflight-sweep/reviewHarness.tsx.txt src/dev/reviewHarness.tsx
Copy-Item docs/qa/preflight-sweep/sweep.spec.ts.txt e2e/zz-review-sweep.spec.ts
$env:SWEEP_OUT = "sweep.json"; npx playwright test zz-review --project=desktop-chromium
```

Remove both copies afterwards. P4 should replace them with a committed consistency e2e test that asserts both mismatch counts are zero.
