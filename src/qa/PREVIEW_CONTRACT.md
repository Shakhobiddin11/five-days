# Preview ↔ DOM checks contract

**Status: proposed by Claude Code (PR #3). Needs Codex's agreement for PR #2 and P4.**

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
  - A defect element that sits inside another source's element (for example, the core strip inside the `layer:mobile` document) must therefore carry its **own** `data-source`.
- **C2.2** Sources are `defect:<FeatureId>` (camelCase as in `FEATURE_IDS`) and `layer:<LayerId>`.
  - Reconciliation maps them to `defect:<FeatureId>` and `missingLayer:<LayerId>`.
  - Any other source (`feature:*`, `block:*`, none) on a violation is an unexpected finding.

## 3. Overflow: two causes, measured independently

The check reports an element **E** when both of these hold, with 1 px tolerance:

1. E's right edge passes the root's right edge;
2. E's right edge passes the right edge of the content box E is laid out in. This is the nearest ancestor that is not `display: inline | contents`, up to the root.

A descendant that is merely as wide as an already-overflowing parent is therefore not reported. A descendant that also overflows that parent **is** reported, with its own source.

What the preview must guarantee:

- **C3.1** `layer:mobile` (mobile off): `.preview-document` is the cause. It must be wider than the root (currently `min-inline-size: 540px` > 375 px) and carry `data-source="layer:mobile"`.
- **C3.2** `defect:core` must overflow **its own parent** in every layer combination, including mobile off.
  - When mobile is off, the parent's content box is at most `540px − horizontal padding` (≈ 500 px at 375 px).
  - The current `min-inline-size: 420px` therefore can't be measured independently. In the PR #2 sweep this happened in 48 of 288 states.
  - **Proposal:** `min-inline-size: 600px` on `.preview-core-strip`, which is safe for any document padding.
- **C3.3** The defect must not stretch its siblings or ancestors past their containing box.
  - Use `grid-template-columns: minmax(0, 1fr)`, `min-inline-size: 0`, or no `stretch` from shared auto tracks.
  - Otherwise each stretched sibling becomes a second cause, attributed to `feature:core` (32 of 288 states in PR #2: `.preview-header-toggles`). Codex is fixing this in PR #2.
- **C3.4** With `mobile` on and no core defect, nothing overflows its parent at 375 px, for every kept-feature set.
- **C3.5** Overflow is never inferred. If a cause can't be measured on its own, the preview is fixed (C3.2), not the reconciliation.

## 4. Visibility

- **C4.1** The checks don't measure content that isn't painted.
  - Skipped: `display: none` or `hidden` on the element or an ancestor, and `visibility: hidden | collapse`.
  - `opacity: 0` is also skipped for `contrast`. A transparent control still receives taps, so it stays a `tapTarget` finding.
  - Defects must therefore be **visibly rendered** to be measured.
- **C4.2** `accessibleName` ignores names coming from hidden descendant text: `hidden`, `aria-hidden="true"`, `display: none`, or `visibility: hidden` without a visible override.
  - A node referenced directly by `aria-labelledby` counts even when it is hidden (accname 1.2).
  - Decorative icons inside a named control should be `aria-hidden="true"`, as in `Comparison`.

## 5. Acceptance (after PR #2 lands)

- The real-browser sweep is re-run on the merged code: 288 states = 3 feature sets × {self, AI, AI reviewed} × 32 layer combinations, phone and desktop.
- It must show **zero** predicted-but-not-measured findings and **zero** unexpected findings.
- P4's consistency e2e (SPEC §8.3) codifies the same sweep.
