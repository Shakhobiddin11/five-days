# Phase 0 review corrections

The four approved corrections update `p0-foundation` in [PR #1](https://github.com/Shakhobiddin11/five-days/pull/1). The implementation and review prompt are at `2ab25fb`. The branch advances from `0055f5f` without rewriting history.

## Corrections

| Review item                           | Files                                                                     | Result                                                                                                                                                                                                        |
| ------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1 — Release history                  | `src/app/useHashRoute.ts`, `src/screens/Release.tsx`, `e2e/smoke.spec.ts` | The automatic Release → Finale redirect replaces the Release history entry. Back returns to Day 5, Forward returns to Finale, and the raw query survives both transitions.                                    |
| MINOR 1 — Submission check            | `.github/workflows/ci.yml`                                                | The validation step retains its nonzero exit status through `pipefail`, and step-level continuation lets the job pass. Its failure path emits a warning and writes the captured checklist to the job summary. |
| MINOR 2 — CI triggers and permissions | `.github/workflows/ci.yml`                                                | CI runs on pushes to `main`, pull requests and manual dispatch. The token grants `contents: read`. A new run for the same PR cancels its predecessor.                                                         |
| MINOR 3 — Repository status           | `DECISIONS.md`                                                            | D-028 records the verified private repository, `origin`, PR #1 and the pre-publication no-reply commit metadata. Its evidence list is empty because both referenced sessions are absent from `AI_WORKLOG.md`. |

The review prompt is committed byte-for-byte. The supplied Markdown failed a direct Prettier check, so `.prettierignore` now excludes this one archived prompt, following the original Phase 0 prompt's treatment. This is the only supporting configuration change outside the four corrections.

## Clean install, typecheck and lint

`npm ci && npm run typecheck && npm run lint && npm test && npm run scan:secrets && npm run build && npm run e2e` exited 0. Selected actual output:

```text
added 353 packages, and audited 354 packages in 39s
found 0 vulnerabilities

> five-days@0.0.0 typecheck
> tsc -b --noEmit

> five-days@0.0.0 lint
> eslint .
```

## Unit tests

```text
 Test Files  2 passed (2)
      Tests  46 passed (46)
```

## Secret scan and production build

```text
secrets: 49 tracked text files scanned, 0 matches
evidence: stub (P6 implements parsing)
vite v8.4.1 building client environment for production...
✓ 34 modules transformed.
✓ built in 557ms
```

## Chromium regression and smoke tests

Before the fix, the focused run of the new tests exited 1 with `4 failed`. All four cases stayed on `#/finale` after Back, reproducing the review finding. After the fix, desktop and mobile Chromium passed both new cases and the existing opaque-query test. Selected final output:

```text
ok  2 [desktop-chromium] › e2e\smoke.spec.ts:44:3 › Back after release without a run query (8.9s)
ok  3 [desktop-chromium] › e2e\smoke.spec.ts:44:3 › Back after release with a run query (9.0s)
ok 16 [mobile-chromium] › e2e\smoke.spec.ts:44:3 › Back after release with a run query (630ms)
ok 17 [mobile-chromium] › e2e\smoke.spec.ts:44:3 › Back after release without a run query (681ms)

  18 passed (1.0m)
```

## Formatting

`npx prettier --check .` exited 0:

```text
Checking formatting...
All matched files use Prettier code style!
```

## Strict submission validation

`npm run validate:submission` produced the same six expected P0 failures:

```text
FAIL LINKS.github must not be null
FAIL LINKS.worklog must not be null
FAIL LINKS.site must not be null
FAIL FEATURED_CASE not implemented (P4/P6)
FAIL MY_WEEK not implemented (P1/P6)
FAIL evidence parsing not implemented (P6)
submission: 6 failed checks (expected in P0)
validate:submission exit=1
```

## Git scope checks

`git diff 0055f5f --exit-code -- SPEC.md AI_WORKLOG.md docs/codex/P0-prompt.md` exited 0 with empty diff output. `git diff 0055f5f -- DECISIONS.md` showed only the appended D-028 block, with `evidence: []`. The committed review prompt blob `61c8a85980df6c39e551e73a4040b3d09f642dc7` matches the original file. `git diff 0055f5f --check` exited 0.

## Hosted CI

GitHub recorded exactly one `pull_request` run for `2ab25fb`. Workflow run `46896250740` concluded `success`. Both PR checks were `SUCCESS`, and the merge state was `CLEAN`. [Workflow run and job summary](https://github.com/Shakhobiddin11/five-days/actions/runs/46896250740)

- **Core job `143513331707`:** Typecheck, lint, build and both Chromium projects passed. The log recorded `Contents: read`, `46 passed (46)`, `49 tracked text files scanned, 0 matches`, and `18 passed (22.4s)`. The failure-only upload step was skipped. [Core job](https://github.com/Shakhobiddin11/five-days/actions/runs/46896250740/job/143513331707)
- **Submission job `143513332366`:** The validator exited 1 with all six expected failures. GitHub recorded the warning titled `Submission gate (non-blocking until P7)`. The `Report submission checklist` step ran successfully and wrote the fenced checklist to `GITHUB_STEP_SUMMARY`. The job concluded `success`. [Submission job](https://github.com/Shakhobiddin11/five-days/actions/runs/46896250740/job/143513332366)

GitHub warned that `checkout@v4` and `setup-node@v4` target Node 20 and are being run under Node 24. Both steps passed. The report is committed separately so it can include the completed run ID. The PR comment records the checks for the report commit as well.

The Playwright upload step remains conditional on a core failure. The action passes same-run uploads to the artifact client, which authenticates with the runner's artifact token. The workflow token therefore needs no additional scope for upload. [Upload action source](https://github.com/actions/upload-artifact/blob/v4/src/shared/upload-artifact.ts) · [Artifact client](https://github.com/actions/toolkit/blob/main/packages/artifact/src/internal/shared/artifact-twirp-client.ts) · [Runner token configuration](https://github.com/actions/toolkit/blob/main/packages/artifact/src/internal/shared/config.ts)

## Proposed AI worklog entry

This is a draft for the owner. The `commits` include the four correction commits from this session.

```worklog
id: s-2026-12-02-08
date: 2026-12-02
durationMin: null
estimated: false
phase: setup
actor: codex
model: "gpt-6.2-sol"
extensions: ["Codex collaboration agent", "Codex app MCP (running summary)"]
task: "Apply Claude Code's four approved Phase 0 corrections on the existing branch and pull request"
context: "Read the full correction prompt and its specified prerequisites. Start from PR #1 at 0055f5f. Keep the work within Phase 0."
prompt: "See the exact review correction prompt in docs/codex/P0-fixes-prompt.md"
promptFile: "docs/codex/P0-fixes-prompt.md"
key: true
outcome: "Fixed Back and Forward after release, made the submission check green while preserving strict validation, revised CI triggers and permissions, and appended D-028. Local and hosted verification passed 46 unit tests and 18 Chromium tests. The correction push triggered one pull_request run, 46896250740."
aiErrors: []
myChanges: []
verification: ["four Chromium failures reproduced before the fix", "clean local check chain", "Prettier", "strict submission exit 1", "protected-file and prompt hash checks", "hosted pull request CI"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: ["19b53ce", "c153a3e", "f6b4f30", "2ab25fb"]
provenance: real
```
