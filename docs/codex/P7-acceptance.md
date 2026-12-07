# P7 manual acceptance

Use the exact acceptance deployment linked in the review PR or handoff. Record its URL and commit before testing. All manual checks below are pending until an observer records a result. The standards are in [SPEC.md](../../SPEC.md), §§2.2, 8.6, 8.7, 9.4 and 12.

The original PR #7 candidate passed strict submission validation and the local build, lint, formatting and secret scan. It passed 245 unit tests with one Windows symlink fixture skipped and 52 desktop/mobile Chromium cases. The runtime dependency audit found zero vulnerabilities. Evidence generation reported 32 sessions and 47 decisions with zero errors or warnings. See the [P7.1 report](P7.1-report.md) for the later candidate.

## Journeys

- [ ] **Clean run.** At `/#/`, select «Пройти симуляцию». Keep the six mandatory features on Day 1, select AI for all six on Day 2, find the history bug and review the other five on Day 3, then enable all five quality layers on Day 4. Check Day 5 with «Запустить проверку». The preview updates as choices change. The clean run reaches `/#/finale` with no unresolved findings and spends 25.5 model hours.
- [ ] **Run with risk.** Keep the six mandatory features, assign `core` and `journey` to AI, skip the featured review and leave mobile adaptation off. Check Day 5 for separate measured findings from the preview and the model-rule labels. Enable mobile adaptation from its finding and confirm the result refreshes and costs only 3 model hours. Release with a remaining issue and verify the confirmation and accepted risks in the finale.
- [ ] **State and navigation.** Reload mid-run and on Day 5 after preflight. Use browser Back and Forward, then change an earlier choice and verify downstream state updates. Copy the finale URL and open it in a fresh tab. The same run and summary return. Check the selectable copy fallback where clipboard access is unavailable and verify «Пройти заново» starts a new run.
- [ ] **Recruiter shortcut and owner week.** From Intro, select «Сразу к разбору проекта». The first screen with conclusions includes the hiring reasons with evidence and then contact options. Open the release and comparison details to check six mandatory features, five quality layers and **25.5 hours labeled `МОДЕЛЬ`**. Recorded time and tool tokens match the journal. Missing values read «Нет данных» or equivalent unavailable copy. Planned phase hours remain separate.

## Evidence and presentation

- [ ] On Day 3, verify the real PR #1 Back-loop code and correction link carry `РЕАЛЬНО`. The 18 × 18 px target is labeled `МОДЕЛЬ`. Check two wrong choices and the hint, the correct choice and receipt, and the read-only view after assigning the journey to «Я».
- [ ] In the finale, check the feature list, preview device switch, decision comparison, documented mistakes and all three reasons to work together. Open each reason's evidence link with authorized repository access. Check that the run summary uses descriptive language and no visitor score.
- [ ] Open `/#/workflow` and `/#/stack` from the menu and the finale. Jump through the ten Workflow items using the contents controls. Confirm the route stays `/#/workflow`, the target heading receives focus and timeline filters change the visible records. Section IDs are `tools`, `extensions`, `tasks`, `context`, `prompts`, `verification`, `ai-errors`, `my-changes`, `time`, `tokens`. Verify Stack’s reasons and «Сознательно не использовал».
- [ ] Read the Russian copy aloud. Check navigation labels, visible focus, headings, model and evidence labels and the contrast of text through Day 5.

## Devices and production

- [ ] On a real iPhone with Safari and a real Android phone with Chrome, complete the full run and skip path. Open and close the preview sheet, including browser Back, and complete Flaw Hunt. Check that controls remain reachable at 320 and 375 px without horizontal scrolling. Record any coverage in Samsung Internet separately.
- [ ] Complete the full run in desktop Chrome, Firefox and Safari. Record Edge coverage. Complete a run with keyboard only and test reduced motion. Check menu and sheet focus, Flaw Hunt controls, and the release crossfade. For an axe run, exclude the inert preview and measurement instances and record any serious or critical findings.
- [ ] Open the production URL over HTTPS in a signed-out desktop and mobile session. Save a mobile Lighthouse report from the production URL. Record actual Performance, Accessibility and Best Practices scores against targets of 90, 95 and 95, and LCP against the target of less than 2.5 seconds.
- [ ] Verify the production route loads from a Russian network. Record the date, network or checker, URL and the observed result. If it is slow or inaccessible, record the fallback decision under SPEC §9.4 and retest the selected host when authorized.
- [ ] Confirm the reviewed commit passes core CI, `npm run validate:submission` and the runtime dependency audit from SPEC §9. Review the README, source links, record provenance, unavailable journal fields and repository history.

## Owner sign-off

Give the app to two people who have not seen it. Record time to understand the premise, full-run time and which of the three reasons each person recalls. Targets are 10 seconds for the premise and 3–5 minutes for the full run.

For each check, record the date, deployment or commit, device and browser version, route or run, pass or fail, and supporting screenshot or report. Keep untested checks pending. Record owner acceptance separately after resolving any blockers. Submission and repository visibility require separate authorization.
