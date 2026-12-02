# Phase 0 review — foundation

Local implementation is complete on `p0-foundation`. All required local core checks pass; strict submission validation fails for the six expected P0 omissions. No subsequent phase was started. A remote PR is pending the owner's repository URL; the supplied workspace had no Git repository or remote. GitHub authentication was verified successfully with network access.

## Summary and scope

| SPEC sections           | Implemented in P0                                                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| §4, §9, §12 P0          | Vite 8.4.1, React 19.3.1, strict TypeScript, Node 24.14.0 LTS pin, relative asset base, minimal directory structure                         |
| §2.3                    | Pure hash parser/builder, hashchange hook, all required routes, raw query preservation, browser back/forward                                |
| §3.0, §7, §11           | Paper/ink shell, tokens, self-hosted Cyrillic/Latin fonts, compact mobile top bar, accessible modal menu, static frame and mobile 88px peek |
| §3.1–3.10, P0 overrides | Intro, shared day placeholder, immediate Release redirect, placeholder Finale/Workflow/Stack; no mechanics or finale content                |
| §8.0, §8.5              | Router/menu unit tests; desktop/mobile Chromium smoke checks; core CI and non-blocking submission job                                       |
| §8.4, §10.4             | Empty evidence generator, intentionally failing submission checklist, tracked-text secret scan                                              |
| §9                      | Vercel security headers mirrored by Vite preview and verified against the built app                                                         |
| §1 R18                  | README with run/test/build instructions, project map, TBD live link and planning-document links                                             |

`SPEC.md`, `AI_WORKLOG.md` and the original P0 prompt are unchanged. Only new blocks were appended to `DECISIONS.md`. There is no engine, scenario catalogue, run codec, preview logic, day mechanic, evidence parser, pre-flight system or finale implementation.

## Clean install

The final required command chain used PowerShell exit-code guards after each command, equivalent to:

```sh
npm ci && npm run typecheck && npm run lint && npm test && npm run scan:secrets && npm run build && npm run e2e
```

The chain completed with **exit 0**. Actual clean-install tail:

```text
added 353 packages, and audited 354 packages in 26s

141 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
```

Installation emits a deprecation warning for ESLint 9.39.5. The required `eslint-plugin-jsx-a11y` 6.10.2 declares support through ESLint 9; npm resolved this compatible major. No forced peer-dependency override was used.

## Typecheck

Exit **0**, actual output tail:

```text
> five-days@0.0.0 typecheck
> tsc -b --noEmit
```

## Lint

Exit **0**, actual output tail:

```text
> five-days@0.0.0 lint
> eslint .
```

## Unit tests

Exit **0**. Actual final output:

```text
 Test Files  2 passed (2)
      Tests  46 passed (46)
   Start at  12:12:08
   Duration  2.53s (environment 76%, setup 14%, tests 5%, transform 4%, import 1%)
```

Covers every route, malformed paths/days, opaque queries including invalid percent escapes and repeated parameters, round-trips, conditional external links, menu focus/Escape/scroll restoration and raw query menu destinations. jsdom's dialog methods are stubbed only in the unit-test setup; real browser behavior is tested below.

## Secret scan

Exit **0**. Actual output from the required chain (before this report was added):

```text
> five-days@0.0.0 scan:secrets
> tsx scripts/scan-secrets.ts

secrets: 47 tracked text files scanned, 0 matches
```

The scanner reads Git-tracked UTF-8 text, excludes lockfiles/build output/binaries, checks the five requested secret-pattern families, and prints file/line without disclosing matched values. A final scan after adding the report is recorded below.

## Production build

Exit **0**. Actual output tail:

```text
evidence: stub (P6 implements parsing)

> five-days@0.0.0 build
> tsc -b && vite build

vite v8.4.1 building client environment for production...
transforming...
✓ 34 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                                                  0.74 kB │ gzip:  0.45 kB
dist/assets/jetbrains-mono-cyrillic-400-normal-BEIGL1Tu.woff2    5.32 kB
dist/assets/onest-cyrillic-wght-normal-DayYxulF.woff2           15.86 kB
dist/assets/jetbrains-mono-latin-400-normal-V6pRDFza.woff2      21.16 kB
dist/assets/onest-latin-wght-normal-Dun_Rd-l.woff2              33.76 kB
dist/assets/index-BO-R2hMs.css                                   8.88 kB │ gzip:  2.77 kB
dist/assets/index-DhJgUjSa.js                                  228.19 kB │ gzip: 71.84 kB

✓ built in 617ms
```

The generated, ignored JSON has empty `sessions` and `decisions`, `aggregates: null`, and an ISO `generatedAt`. It does not parse or depend on worklog content.

## Playwright smoke checks

Exit **0**. Actual final tail:

```text
  ok  3 [desktop-chromium] › e2e\smoke.spec.ts:91:3 › all routes at 320px have no horizontal scroll and 44px controls (10.2s)
  ok  6 [desktop-chromium] › e2e\smoke.spec.ts:91:3 › all routes at 375px have no horizontal scroll and 44px controls (9.9s)
  ok 10 [mobile-chromium] › e2e\smoke.spec.ts:91:3 › all routes at 375px have no horizontal scroll and 44px controls (5.9s)
  ok 12 [mobile-chromium] › e2e\smoke.spec.ts:91:3 › all routes at 320px have no horizontal scroll and 44px controls (4.8s)

  14 passed (22.0s)
```

The two projects use 1280×800 desktop and 375×812 mobile Chromium. Tests run `npm run build && npm run preview` themselves. They cover Intro → Days 1–5 → Finale, skip path, back/forward, keyboard menu/focus wrapping/Escape/focus return, scroll locking, every route at 320/375px, minimum 44×44px visible buttons/links, raw query preservation through navigation/reload/menu/release, and unknown-route fallback. Environment `NO_COLOR`/`FORCE_COLOR` warnings are non-failing.

## CSP and runtime requests

Both projects passed the built-app CSP test. The browser received all four deployment headers, recorded no runtime or CSP console errors during the tested interactions, and made only same-origin requests. No inline-script permission or inline-style permission was needed. `style-src 'self'` is intentionally stricter than the optional allowance in SPEC §9.

## Submission validation — expected failure

`npm run validate:submission` exits **1**, as required for P0. Actual output:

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

## Visual inspection and accessibility details

Captured and visually inspected Intro at 320, 375, 768, 1280 and 1920px. All five additional measurements reported `overflow: false`; all four Latin/Cyrillic font faces loaded. Reduced-motion mode reported `cursorAnimation: none`; normal mode reported the blinking animation. Keyboard focus measured a solid 2px ink outline, 2px offset and a 5px orange outer ring. Screenshots use reduced motion for a stable cursor.

The five required screenshots are below. Intro and Day 1 mobile captures use 375×1000 to include the full copy and fixed peek in one image; the menu capture uses 375×812. Browser smoke tests separately use the required 375×812 project viewport.

### Intro — 375px

![Intro at 375px](../screenshots/p0-intro-375.png)

### Intro — 1280px

![Intro at 1280px](../screenshots/p0-intro-1280.png)

### Day 1 — 375px

![Day 1 at 375px](../screenshots/p0-day1-375.png)

### Day 1 — 1280px

![Day 1 at 1280px](../screenshots/p0-day1-1280.png)

### Menu — 375px

![Keyboard-opened menu at 375px](../screenshots/p0-menu-375.png)

Additional views: [320px](../screenshots/p0-intro-320.png), [768px](../screenshots/p0-intro-768.png), [1920px](../screenshots/p0-intro-1920.png).

## Decisions and deviations

- **D-021:** measured colour contrast; small orange text uses `#AD3300` (5.673:1 on paper), secondary ink is 7.930:1 on paper and 7.242:1 on paper-2. Bright orange and low-contrast rules are decorative.
- **D-022:** add the necessary React DOM renderer and three development type packages beyond the literal install list; pin the supported local Node LTS; use native Vite JSX support.
- **D-023:** omit the unnecessary `unsafe-inline` style permission; mirror deployment headers in Vite preview.
- **D-024:** initialize the document-only workspace with a `main` baseline and the requested feature branch; no remote was supplied.
- **D-025:** keep the entire query substring opaque; return to the last journey route from informational screens; use one day-route component with a day parameter.
- **D-026:** load the actual Fontsource subset assets through a local CSS wrapper because the assumed subset CSS paths do not exist in this package version.
- **D-027:** correct the initial sandbox-only GitHub authentication diagnosis; authentication works with approved network access.

## Failures found and corrected

- The first browser run could not start because the Onest subset CSS imports were wrong. The first attempted replacement path was also absent; inspecting the installed package led to the final subset wrapper. Production build and E2E now pass.
- An obsolete explicit `esbuild` JSX setting produced a Vite/Vitest warning. Removed it in favour of the native transform and TypeScript JSX setting; the final run has no such warning. Added the JSON import attribute Vite requested.
- The first browser suite completed with **12 passed, 2 failed**: native dialog Tab navigation could reach browser chrome. Explicit first/last wrapping fixed both failures; final result is **14 passed**.
- Visual inspection found an unwanted focus ring on the programmatically focused heading. Suppressed it on headings while preserving the required focus rings on controls.
- A preview was briefly started while the E2E server owned the port; Vite rejected it. A validation command was also attempted during `npm ci`, while `tsx` was temporarily absent. These were sequencing mistakes, not passes. Final checks and screenshot capture ran after their prerequisites completed.
- Sandbox Git writes and npm registry access initially failed; approved execution outside those restrictions succeeded. The sandbox-only GitHub check falsely suggested invalid authentication; the network-enabled check verified it.

## Unresolved items and approval boundary

- **Remote PR:** no remote URL is configured; the owner has been asked for the intended repository URL. No repository URL was invented, no remote was created and nothing was pushed to `main`.
- **Hosted CI and deployment:** workflow files exist and local checks pass, but GitHub Actions has not run. No Vercel project or public URL was created; owner connection and real-phone preview verification remain.
- **Independent review:** Claude Code review and owner verification have not been performed or claimed.
- **Toolchain warning:** ESLint 9 is deprecated upstream; upgrading requires compatible support from the required accessibility plugin. It does not fail the requested checks; installation audit reported zero vulnerabilities.
- **Expected incompleteness:** external links and the later-phase features intentionally remain absent. The skip path is the P0 placeholder direct to Finale. No P1 guards or run decoding exist.

Stop here for owner approval. Do not start Phase 1.

## Proposed AI worklog entry — owner review required

This is a proposal only. `AI_WORKLOG.md` has not been edited. `myChanges: []` means no owner-authored changes were observed during this session; it does not claim that the owner reviewed the result. Durations and token counts are unknown. The exact serving model identifier is not available, so `model` is null.

```worklog
id: s-2026-12-02-06
date: 2026-12-02
durationMin: null
estimated: false
phase: setup
actor: codex
model: null
extensions: ["Sites skill (local workflow)", "Codex app MCP (running summary)"]
task: "Execute Phase 0 foundation only and report actual checks for owner approval"
context: "Read SPEC.md v1.1, DECISIONS.md, AI_WORKLOG.md and docs/codex/P0-prompt.md in full; workspace initially contained only planning documents"
prompt: |
  Read SPEC.md, DECISIONS.md, AI_WORKLOG.md and docs/codex/P0-prompt.md in full.

  Execute Phase 0 strictly according to P0-prompt.md.

  Do not implement subsequent phases. Run the required checks and report actual results, any deviations, unresolved issues and a proposed AI worklog entry.

  Stop after completing Phase 0 and wait for my approval.
promptFile: "docs/codex/P0-prompt.md"
key: true
outcome: "Phase 0 shell, opaque hash router, local fonts, evidence/validation scaffolding, secret scan, README and CI on p0-foundation; 46 unit tests and 14 Chromium tests passed; submission validation failed for 6 expected P0 omissions; screenshots saved; remote PR pending repository URL"
aiErrors:
  - "Used unsupported Onest subset CSS paths; corrected after inspecting the installed package and loaded only the real Latin/Cyrillic font assets"
  - "Assumed native dialog focus containment would wrap Tab within menu controls; 2 browser tests failed, then passed after explicit edge wrapping"
  - "Used an obsolete explicit esbuild option and omitted a JSON import attribute; corrected Vite configuration warnings"
  - "Programmatic heading focus showed an unwanted ring; removed the heading ring while preserving control focus visibility"
  - "Attempted preview while the E2E server owned the port and validation during npm ci; reran sequentially after prerequisites completed"
  - "Initially treated sandbox GitHub authentication failure as definitive; network-enabled check confirmed valid authentication and D-027 corrected the diagnosis"
myChanges: []
verification: ["npm ci", "typecheck", "lint", "46 Vitest tests", "tracked-text secret scan", "production build", "14 desktop/mobile Chromium tests", "expected submission validation exit 1", "built-app CSP and same-origin request checks", "visual inspection at 320/375/768/1280/1920px", "font loading, reduced-motion and focus measurements", "git diff checks"]
tokens: { input: null, output: null, total: null, source: unavailable }
commits: ["56df191", "05db56f", "cd921dd", "2ba8d84", "d652401", "e78c1d4"]
provenance: real
```

The commits list names the completed implementation series at the time this draft was written; subsequent review-artifact commits are visible in Git history.

## Final repository checks

Final scan after staging the report and all eight screenshots exited **0**:

```text
secrets: 48 tracked text files scanned, 0 matches
```

`git diff --cached --check` exited **0**. `git diff main --exit-code -- SPEC.md AI_WORKLOG.md docs/codex/P0-prompt.md` exited **0**, confirming the three protected inputs are unchanged. `DECISIONS.md` contains appended blocks only. The branch is `p0-foundation`; `git remote -v` returned no remotes. The owned preview server was stopped after screenshots.
