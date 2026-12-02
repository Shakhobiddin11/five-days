# Codex task: FIVE DAYS — Phase 0 review corrections

An independent Claude Code review of Phase 0 (PR #1, `p0-foundation` @ `0055f5f`) found one MAJOR and several MINOR issues. The owner approved the review. Your task is to fix **exactly four items** listed below on the **existing** branch and PR. Nothing else.

Before writing code, read:

- `SPEC.md` §2.3 (routing rules), §8.4–8.5 (build modes, CI), §12 row P0;
- `DECISIONS.md` D-024 and D-027;
- `docs/codex/P0-report.md`;
- `src/app/router.ts`, `src/app/useHashRoute.ts`, `src/screens/Release.tsx`, `e2e/smoke.spec.ts`, `.github/workflows/ci.yml`.

## Ground rules

- **Branch:** keep working on `p0-foundation`. Add new commits on top of `0055f5f` and push them to update PR #1.
  - No force-push, no history rewrite, no new branch, no new PR.
- **Do not merge the PR. Do not begin Phase 1.**
- **Keep the existing architecture and visual design unchanged.**
  - No restyling, no new components, no new dependencies.
  - No refactors beyond what each fix strictly needs.
- **Protected files:**
  - Do not edit `SPEC.md`, `AI_WORKLOG.md` or `docs/codex/P0-prompt.md`.
  - Only *append* to `DECISIONS.md`. Never edit existing blocks.
- **Deferred items:** the review's other suggestions (MINOR 4 evidence links, MINOR 5 repository visibility, per-route titles, duplicated day slate, typography regex, double build in CI, Playwright retries, ESLint 9) are deferred to their phases. Do **not** address them here.
- **Commits:** small and scoped, e.g. `router: support history replacement`, `test: cover Back after release`, `ci: …`, `docs: …`.

## Fix 1 (M1, MAJOR): Release → Finale must replace history

**Problem (verified in Chromium):**

- From `#/day/5`, «Выпустить» navigates to `#/release`.
- `Release.tsx` then calls `navigate('finale')`, which *adds* a history entry because `navigate` assigns `location.hash`.
- Pressing Back returns to `#/release`, which immediately redirects to `#/finale` again. The user can never go back to Day 5.
- This violates SPEC §2.3 ("Back/forward browser buttons work").

**Required change:**

1. **Extend `navigate` in `useHashRoute.ts`** with an optional third argument: `navigate(route, params?, options?: { replace?: boolean })`.
   - Default behaviour (push) stays exactly as it is.
   - With `replace: true`, use `window.location.replace(<same hash string buildHash produces>)`. A same-document hash replacement updates the URL, fires `hashchange` (so `useSyncExternalStore` still re-renders) and does not add a history entry.
   - Do not use `history.replaceState`. It does not fire `hashchange`, so the hook would not update.
   - The current raw `run` query MUST still be preserved verbatim (unchanged opaque-query behaviour).
2. **`Release.tsx`:** use `navigate('finale', undefined, { replace: true })`.
3. Update the `navigate` prop types in screens only where the compiler requires it. Behaviour elsewhere is unchanged.

**Regression tests (add to `e2e/smoke.spec.ts`; both Playwright projects run them):**

- **Back after release:**
  1. Start at `/#/day/5`, click «Выпустить», and expect `#/finale`.
  2. `page.goBack()` → URL is `#/day/5` and the Day 5 heading is visible.
  3. `page.goForward()` → URL is `#/finale`.
  4. At no point during this sequence does `location.hash` stay on `#/release` after navigation settles.
- **Back after release with a run query:** same sequence starting at `/#/day/5?<the existing opaque test query>`.
  - Finale keeps the query verbatim.
  - Back returns to `#/day/5?<query>` verbatim.
- The existing test "raw run query survives navigation, menu, reload and release" must still pass unchanged.

If you add a unit test for the hook, keep it small. Note that jsdom's `location.replace` support for hash-only URLs may be limited. The e2e tests are the required proof.

## Fix 2 (MINOR 1): the submission job must not show a red check, and must stay strict

**Problem:**

- `continue-on-error: true` is set at the **job** level of `submission`.
- The workflow concludes `success`, but GitHub still reports the `submission` check as **failed** on the PR (red ✗).

**Required change in `.github/workflows/ci.yml`:**

1. Remove the job-level `continue-on-error`.
2. Give the validation step an `id` (e.g. `submission`) and set `continue-on-error: true` **on that step**. Add a comment: `# P7: remove continue-on-error to make the submission gate blocking (SPEC §8.5).`
3. Run it with `shell: bash` and capture the output while preserving the exit status. Use `set -o pipefail` explicitly, e.g. `npm run validate:submission 2>&1 | tee submission.txt`.
4. Add a follow-up step with `if: steps.submission.outcome == 'failure'` that:
   - emits a `::warning title=Submission gate (non-blocking until P7)::…` annotation;
   - appends the captured checklist to `$GITHUB_STEP_SUMMARY` inside a fenced block.
5. **Do not change `scripts/validate-submission.ts`.** `npm run validate:submission` MUST still exit **1** locally with the same 6 expected Phase 0 failures. Strict final-submission enforcement is unchanged.

**Expected hosted result:** the `submission` check is green, its step shows as failed-but-allowed, and the run shows the warning annotation and the job summary.

## Fix 3 (MINOR 2): no duplicate CI runs; least privilege; concurrency

**Problem:** `on: [push, pull_request]` produced two CI runs for the same commit (`0055f5f`): one `push`, one `pull_request`.

**Required change in `.github/workflows/ci.yml`:**

```yaml
on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: ci-${{ github.workflow }}-${{ github.event.pull_request.number || github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
```

- Keep both jobs' steps otherwise as they are (apart from Fix 2).
- Confirm that `actions/upload-artifact` still works with `contents: read` (it does not need extra token scopes). If you find it needs more, add only the minimal scope and record why in the PR comment.

**Expected hosted result:** pushing to `p0-foundation` produces **exactly one** CI run (event `pull_request`) per push.

## Fix 4 (MINOR 3): append D-028

D-024 says no remote was configured and GitHub authentication was invalid. D-027 corrected only the authentication part. Append this block to the end of `DECISIONS.md`, adjusting only facts you can verify (e.g. with `git remote -v` and `gh pr view 1`):

```decision
id: D-028
date: 2026-12-02
title: "Repository status update (supersedes the repository-status parts of D-024 and D-027)"
decision: "The remote origin is the GitHub repository Shakhobiddin11/five-days. Phase 0 is delivered on branch p0-foundation through PR #1 into main; commits were recreated with the GitHub no-reply address before the first push (same trees, messages and timestamps). The repository is currently private."
reason: "D-024 stated that no remote existed and D-027 that a repository URL was still needed; both are no longer true. Recording verified state keeps the decision log accurate."
alternatives: []
evidence: []
```

- Set `evidence` to `["s-2026-12-02-06", "s-2026-12-02-07"]` **only if** those session ids exist in `AI_WORKLOG.md` when you commit. Otherwise leave it `[]`. Do not edit `AI_WORKLOG.md`.
- Do not change D-024 or D-027 themselves.

## Verification (run all of them; report real output)

Locally, sequentially, from a clean install:

```sh
npm ci && npm run typecheck && npm run lint && npm test && npm run scan:secrets && npm run build && npm run e2e
npx prettier --check .
npm run validate:submission   # MUST exit 1 with the 6 expected P0 failures
git diff 0055f5f --exit-code -- SPEC.md AI_WORKLOG.md docs/codex/P0-prompt.md
git diff 0055f5f -- DECISIONS.md   # must show only the appended D-028 block
```

After pushing, on GitHub:

- exactly one CI run for the new head commit, with event `pull_request`;
- the `core` check is green;
- the `submission` check is **green** and shows the warning annotation and the job summary;
- no new failed checks on PR #1.

## Definition of done

1. Back from Finale after «Выпустить» returns to Day 5 (with and without a run query). Both regression tests pass on desktop and mobile Chromium.
2. All previously passing checks still pass. The new unit/e2e totals are reported exactly.
3. `validate:submission` still exits 1 locally with the same 6 failures; in CI its job is green with a visible warning.
4. One CI run per push to the PR. `permissions: contents: read` and the concurrency group are in place.
5. D-028 appended; protected files unchanged.
6. No other changes: architecture, visuals, dependencies and deferred items untouched.

## Report

1. Commit `docs/codex/P0-fixes-report.md` containing:
   - each fix mapped to the files changed;
   - the actual command output tails (including the `validate:submission` exit 1);
   - the hosted CI run id(s) and check results for the new head;
   - any deviations or surprises (e.g. jsdom limitations).
2. Commit this prompt as `docs/codex/P0-fixes-prompt.md` (unchanged).
3. Post one concise comment on PR #1 summarizing the four fixes and linking the report. Do not edit the existing PR description beyond what's necessary to stay accurate.
4. In the report, include a **draft** worklog block (`actor: codex`, id `s-2026-12-02-08`, `durationMin: null`, model only if known, tokens only if reported, honest `aiErrors`) for the owner to review. Do not edit `AI_WORKLOG.md` yourself.

Then stop and wait for owner approval. **Do not merge. Do not start Phase 1.**
