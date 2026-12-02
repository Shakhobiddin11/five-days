# Preview ↔ DOM checks contract

**Status: agreed, 2026-12-02.** Claude Code proposed it in PR #3 and on PR #2. Codex implemented it in PR #2 at `81b1afc`, by a different route for the overflow causes (§3). Both PRs were approved by the owner after the browser sweep in §5 passed. This text describes the implementation as it is at `81b1afc`.

This contract defines what the preview (`src/preview/`, owned by Codex) and the DOM checks (`src/qa/checks/`, owned by Claude Code) promise each other. The goal is that every predicted DOM finding (SPEC §5.2) is backed by an **actual measurement**, and that every measurement can be attributed to exactly one source. SPEC §6.4 reconciliation stays as written:

- A finding that is predicted but not measured is **not shown**.
- A finding that is measured but not predicted is shown as **unexpected**.

Nothing here lets a prediction stand in for a measurement.

## 1. Measurement instance (P4 `runPreflight`)

- **C1.1** Each check is called with the `[data-preview]` element itself as `root`.
  - That element is `aria-hidden` and `inert` by design (SPEC §6.3). The checks ignore those two attributes on the root only, so a wrapper root would hide everything inside it.
- **C1.2** The instance is unscaled, at stage `assembled`, with `animate={false}`.
  - The phone instance's `[data-preview]` is exactly 375 px wide; the desktop instance is 1280 px.
- **C1.3** `overflow` and `tapTarget` run on the phone instance only.
  - `contrast`, `altText` and `accessibleName` run on both instances.
  - Findings are deduplicated by `(check, source)`.

## 2. Attribution

- **C2.1** The checks report the **closest** `data-source` at or above the element that causes a violation.
  - A defect element that sits inside another source's element (for example, the core strip `.preview-core-strip` inside the header, which carries `feature:core`) must therefore carry its **own** `data-source`.
- **C2.2** Sources are `defect:<FeatureId>` (camelCase as in `FEATURE_IDS`) and `layer:<LayerId>`.
  - Reconciliation maps them to `defect:<FeatureId>` and `missingLayer:<LayerId>`.
  - Any other source (`feature:*`, `block:*`, none) on a violation is an unexpected finding.

## 3. Overflow: two causes, measured independently

The check reports an element **E** when both of these hold, with 1 px tolerance:

1. E's right edge passes the root's right edge;
2. E's right edge passes the right edge of the content box E is laid out in. This is the nearest ancestor that is not `display: inline | contents`, up to the root.

A descendant that is merely as wide as an already-overflowing parent is therefore not reported. A descendant that also overflows that parent **is** reported, with its own source.

What the preview guarantees (as implemented in PR #2 at `81b1afc`):

- **C3.1** `layer:mobile` (mobile off): the cause is `.preview-panels`, which carries `data-source="layer:mobile"` only when mobile is off.
  - `mobile.css` gives it `min-inline-size: 540px` under `[data-stage='assembled'][data-layer-mobile='off']`.
  - That makes it wider than its parent's content box: 335 px at 375 px (the document's padding is 20 px with mobile off).
  - `.preview-document` itself no longer overflows: `grid-template-columns: minmax(0, 1fr)` and no minimum width.
- **C3.2** `defect:core` overflows **its own parent** in every layer combination.
  - `.preview-core-strip` (`min-inline-size: 420px`, `data-source="defect:core"`) sits in the header.
  - With the mobile cause moved to the panels, the header is never wider than the document's content box (335 px with mobile off, 343 px with mobile on, at 375 px). So the strip always overflows the header on its own.
  - Earlier proposal, _not adopted_: widen the strip to 600 px while `.preview-document` stayed the mobile cause. Codex removed the nesting instead, which needs no larger defect.
- **C3.3** The defect does not stretch its siblings or ancestors past their containing box.
  - `.preview-document` and `.preview-masthead` use `grid-template-columns: minmax(0, 1fr)`, so the strip can't widen a shared auto track.
  - Before the fix, `.preview-header-toggles` was stretched and reported as `feature:core` in 32 of 288 states.
- **C3.4** With `mobile` on and no core defect, nothing overflows its parent at 375 px, for every kept-feature set.
- **C3.5** Overflow is never inferred. If a cause can't be measured on its own, the preview is fixed, not the reconciliation.
- **C3.6** The two overflow sources live in **sibling** subtrees (header and panels). Keep them that way: nesting one cause inside the other again would hide the inner one unless it also overflows its own parent.

## 4. Visibility

- **C4.1** The checks don't measure content that isn't painted.
  - Skipped: `display: none` or `hidden` on the element or an ancestor, and `visibility: hidden | collapse`.
  - `opacity: 0` is also skipped for `contrast`. A transparent control still receives taps, so it stays a `tapTarget` finding.
  - Defects must therefore be **visibly rendered** to be measured.
- **C4.2** `accessibleName` ignores names coming from hidden descendant text: `hidden`, `aria-hidden="true"`, `display: none`, or `visibility: hidden` without a visible override.
  - A node referenced directly by `aria-labelledby` counts even when it is hidden (accname 1.2).
  - Decorative icons inside a named control should be `aria-hidden="true"`, as in `Comparison`.

## 5. Acceptance

Run on 2026-12-02 against a temporary checkout that combined PR #2 (`81b1afc`) and PR #3 (`0bb5524`), in Chromium 159.0.8154.6. Full record, raw results and the harness: [`docs/qa/preflight-sweep/`](../../docs/qa/preflight-sweep/README.md).

- **Scope:** 288 Day 5 states = 3 feature sets × {self, AI, AI reviewed} × 32 layer combinations. Each was rendered unscaled at phone (375 px) and desktop (1280 px).
- **Result:**
  - All 832 predicted DOM findings were measured with the expected source.
  - **0** findings were predicted but not measured, and **0** were measured but not predicted.
  - All instances had the expected width.
- **Earlier run, with PR #2 at `a1de626` and PR #3's original outermost-only overflow check at `2afef15`:**
  - 48 states hid `defect:core` (predicted, not measured).
  - 32 states showed an unexpected `feature:core` overflow.
- P4's consistency e2e test (SPEC §8.3) should codify this sweep and keep both counts at zero.
