# Final evidence preparation

## Featured case

The Day 3 case uses the nine original lines of [Release.tsx at `0055f5f`](https://github.com/Shakhobiddin11/five-days/blob/0055f5f/src/screens/Release.tsx). Codex authored the Phase 0 navigation in s-06. Claude Code found the loop during independent review in s-07. The call pushed Finale into history, so Back revisited Release and triggered another redirect. [Correction `19b53ce`](https://github.com/Shakhobiddin11/five-days/commit/19b53ce64995ab444c3f6a9ddeb64fa409a88415) replaces the Release entry. [The correction report](P0-fixes-report.md) records four Chromium cases that failed before the fix and passed afterward.

The actual receipt carries `РЕАЛЬНО`. A separate `МОДЕЛЬ` note identifies the preview's 18 × 18 px tap target. D-037 records the choice to model navigation operability with `tapTarget`.

## MY_WEEK draft

The six mandatory features are the real release scope. D-016 puts optional features in the simulation only. D-006 and D-009 also explicitly establish the runtime chat and English cuts. D-038–D-043 give the finale the six structured rows with links back to recorded sessions.

The draft projects the six mandatory features as AI-assisted, counts the recorded independent reviews and checks as model review, and includes the five quality layers and preflight. The source records separately describe the owner's Phase 0 deployment and Samsung visual inspection. PR #6 remains the delivery and verification source for the completed Workflow and Stack. The candidate runs at 25.5 simulated hours with zero modeled findings. `MY_WEEK_FINAL` stays false.

## Owner confirmation

1. Confirm the model projection in D-044. The proposed core row reflects AI-assisted implementation, with your deployment and phone check credited separately. The review field represents documented independent review and verification. If you prefer the core row to represent your deployment ownership, the candidate costs 27 model hours.
2. Supply any additional personal rewrite, accepted risk, original prompt, or actual duration or tool token total only if you have the original record and want it included. Unavailable entries already have an explicit unknown value and do not require transcription or estimation.

## Before finalizing

Check corrected PR #6 against the current main. Re-run the combined build, strict validator, balance check, and browser skip and share replay on the accepted candidate. Flip `MY_WEEK_FINAL` after the owner confirms the projection.

## Preparation checks

The P6 parser at `dcce923` accepted the prepared files in strict mode with 27 sessions, 44 decisions, six structured scope exclusions, and zero issues. Actual durations and tool-reported token totals remain unavailable. The prepared branch's submission check passes `FEATURED_CASE`. Its remaining gates are the draft week flag and integration of the P6 pipeline.

The local clean install, typecheck, lint, formatting, build, and secret scan passed. Vitest passed 184 tests. Playwright passed 42 desktop and mobile Chromium cases, including the actual and model labels on Day 3 and skip and link replay on the documented draft.
