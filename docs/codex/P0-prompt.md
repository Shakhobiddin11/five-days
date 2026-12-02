# Codex task: FIVE DAYS — Phase 0 (Foundation)

You are the primary implementation agent for **FIVE DAYS**, a static Vite + React + TypeScript web app. The repository root contains `SPEC.md` (v1.1, the source of truth), `DECISIONS.md` and `AI_WORKLOG.md`. **Read `SPEC.md` §0, §1, §2.3, §3.0, §4, §7, §8.0, §8.4, §8.5, §9, §11 and §12 (row P0) before writing any code.**

Implement **Phase 0 only**. Do **not** implement anything from P1 or later:

- no engine;
- no scenario data;
- no preview logic;
- no day mechanics;
- no evidence parsing;
- no finale.

When P0 is complete, stop and report. The owner reviews each phase before the next one starts.

## Objective

A clean, working project foundation:

- an initial visual shell in the "production journal" style;
- basic hash navigation across all routes;
- the core testing infrastructure and CI;
- a successful `npm run build`, ready for the owner to connect to Vercel.

## Work on a branch

Create the branch `p0-foundation`. Make small, scoped commits (`setup: …`, `shell: …`, `test: …`, `ci: …`). Open one PR to `main` at the end. Don't push to `main` directly.

## Tasks

### 1. Project setup

- Vite (latest stable) + React 18+ + TypeScript.
  - `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`.
- Pin the Node LTS version in `.nvmrc` and `package.json#engines`.
- `vite.config.ts`: `base: './'` (host-agnostic output, SPEC §9.4).
- **Install only what P0 needs:** React, Vite, TypeScript, ESLint (flat config: `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`), Prettier, Vitest, `@testing-library/react`, `jsdom`, `@playwright/test`, `@fontsource-variable/onest`, `@fontsource/jetbrains-mono`, `tsx` (for scripts).
- **Do not add** `zod`, `yaml`, `motion` or `fast-check` yet; later phases add them.
- `.gitignore`: `node_modules`, `dist`, `.env*`, `*.local`, `src/content/generated/`, `playwright-report/`, `test-results/`.
- **`package.json` scripts:**

  | Script | Runs |
  |---|---|
  | `dev` | `vite` (with `predev` → `npm run evidence`) |
  | `build` | `tsc -b && vite build` (with `prebuild` → `npm run evidence`) |
  | `preview` | `vite preview` |
  | `typecheck` | `tsc -b --noEmit` (or equivalent) |
  | `lint` | `eslint .` |
  | `format` | `prettier --write .` |
  | `test` | `vitest run` |
  | `e2e` | `playwright test` |
  | `evidence` | `tsx scripts/build-evidence.ts` |
  | `scan:secrets` | `tsx scripts/scan-secrets.ts` |
  | `validate:submission` | `tsx scripts/validate-submission.ts` |

### 2. Directory skeleton (SPEC §4.3)

- Create only the folders and files P0 actually uses.
- **No empty placeholder modules with fake logic.** Do not create `engine/`, `preview/` or `qa/` yet.
- Keep the structure compatible with §4.3 so later phases slot in.

### 3. Design tokens and global styles (SPEC §11)

- `src/styles/tokens.css`: all tokens from §11.1, plus the type scale (§11.2), spacing (4 px base), radius, motion durations and easing (§11.4).
- **Contrast:**
  - Compute a `--signal-ink` value that passes **≥ 4.5:1** on `--paper`.
  - Verify `--ink-2` on `--paper` and `--paper-2`.
  - Record the measured ratios in a new `DECISIONS.md` block (`id: D-021`, title "Colour contrast values", `evidence: []`), with each measured ratio in the decision text.
- `src/styles/fonts.ts`: import Onest Variable and JetBrains Mono from Fontsource, Cyrillic + Latin subsets, only the weights used.
- `src/styles/global.css`:
  - reset;
  - `body` uses the paper/ink tokens;
  - a `:focus-visible` style per §11.1;
  - `prefers-reduced-motion` handling;
  - `dvh` units, never raw `100vh`.
- Respect the §11.5 anti-patterns: no gradients, shadows or emoji.

### 4. Hash router (SPEC §2.3)

- `src/app/router.ts`: a **pure** `parseHash(hash: string) → { route, params, query }` and `buildHash(route, params?, query?) → string`.
  - **Routes:** `intro` (`#/`), `day` (`#/day/1`–`#/day/5`), `release`, `finale`, `workflow`, `stack`.
  - Unknown or malformed paths and day numbers outside 1–5 → `intro`.
  - The `run` query parameter (and any other query) is preserved verbatim as an opaque string. **Do not decode it** (P1 does).
- `src/app/useHashRoute.ts`: subscribes to `hashchange`, returns the parsed route, and exposes `navigate(route, params?)`, which keeps the current `run` query.
- Run-state guards (`furthest`, release without a run) are **P1/P3**. Not now.

### 5. App shell (SPEC §3.0, §7)

- `src/content/copy.ru.ts`: **all** Russian UI strings used in P0 (no hard-coded Russian in components). Use the draft copy from SPEC §3 verbatim where given.
- `src/content/links.ts`: `export const LINKS = { github: null, worklog: null, site: null } as const` with type `string | null`. Never invent URLs.
- **`TopBar`:**
  - wordmark (`ПЯТЬ ДНЕЙ` / `FIVE DAYS`, short form `5Д` under 768 px);
  - on day routes, the day slate text `ДЕНЬ N / 5` (hours display is P3; render nothing for hours yet);
  - a menu button (≥ 44×44 px, accessible name «Меню»).
- **`Menu`:**
  - a full-height panel/overlay with items: Путь · AI Workflow · Стек, plus GitHub and AI_WORKLOG.md **only if** their `LINKS` value is non-null;
  - external links use `rel="noopener noreferrer"`;
  - focus moves into the menu on open, Esc closes it, focus returns to the menu button, background scroll is locked;
  - fully keyboard-operable.
- **Layout regions (`App.tsx`):**
  - top bar;
  - main column;
  - preview region.
    - **≥ 768 px:** a sticky right column (40% at 768–1199 px, ~42% at ≥ 1200 px) containing a static `DeviceFrame` placeholder: an empty frame with a blinking cursor, `aria-hidden`, cursor animation disabled under reduced motion.
    - **< 768 px:** a static 88 px "peek" bar at the bottom labelled «Превью», with `env(safe-area-inset-bottom)` and matching bottom padding on main. **It does not expand yet** (P3).
- **Screens** (`src/screens/`), one per route, styled with the tokens:
  - **Intro:**
    - mono line `02.12.2026 · ТЗ получено`;
    - display headline «Пять дней, чтобы создать продукт»;
    - lead;
    - honesty line;
    - primary «Начать неделю» → `#/day/1`;
    - secondary «Смотреть мою неделю» → `#/finale` (placeholder skip path).
  - **Day 1–5:**
    - the day title from SPEC §3.2–3.6;
    - one line «Механика появится в следующих фазах» (Mechanics arrive in later phases) in mono, small;
    - a primary button `Следующий день →` (Day 5: `Выпустить` → `#/release`).
    - Back navigation works via the browser.
  - **Release:** a placeholder that immediately routes to `#/finale` (no animation yet).
  - **Finale / Workflow / Стек:** a page title per SPEC §3.8–3.10 plus «Раздел в работе» (Section in progress). No content.

**Visual bar for P0:** typography, spacing, rules and paper/ink must already look intentional and editorial at 320, 375, 768, 1280 and 1920 px. This is the first thing the owner will judge.

### 6. Evidence and validation scaffolding (SPEC §8.4, §10.4)

- `scripts/build-evidence.ts` **stub:** writes `src/content/generated/evidence.json` = `{ "sessions": [], "decisions": [], "aggregates": null, "generatedAt": <ISO> }`. It never fails because of worklog content (parsing comes in P6). Log one line: "evidence: stub (P6 implements parsing)".
- `scripts/validate-submission.ts` **skeleton:** runs checks and prints a checklist. Exits non-zero if any fails. In P0 it MUST fail with clear messages for:
  - any `LINKS` value that is `null`;
  - "FEATURED_CASE not implemented (P4/P6)";
  - "MY_WEEK not implemented (P1/P6)";
  - "evidence parsing not implemented (P6)".
- `scripts/scan-secrets.ts`: scan tracked text files (exclude `node_modules`, `dist`, lockfiles, binaries) for common secret patterns: `sk-…`, `ghp_…`, `AKIA…`, `-----BEGIN … PRIVATE KEY-----`, `api[_-]?key\s*[:=]\s*['"][^'"]{16,}`. Exit non-zero on a match and print the file and line.

### 7. Security headers (SPEC §9.4)

`vercel.json` with the headers from SPEC §9 item 4. No rewrites are needed (hash routing). Confirm the built app runs under that CSP with `vite preview` (no inline scripts). If anything requires relaxing the CSP, **don't relax it silently**: add a `DECISIONS.md` block explaining why.

### 8. Tests (core tier only, SPEC §8.0)

- **Vitest (jsdom):**
  - `parseHash` / `buildHash` table tests: every route, unknown paths, bad day numbers, `run` query preserved verbatim, round-trip;
  - `Menu` renders GitHub / AI_WORKLOG items only when links are non-null (inject links via props or a module mock);
  - `Menu` closes on Esc and returns focus.
- **Playwright** (`playwright.config.ts`):
  - projects `desktop-chromium` (1280×800) and `mobile-chromium` (375×812, `isMobile`, `hasTouch`);
  - `webServer` runs `npm run build && npm run preview`.
- **`e2e/smoke.spec.ts`:**
  - Intro renders the headline;
  - clicking through «Начать неделю» → Day 1 → … → Day 5 → `Выпустить` lands on Finale;
  - the skip button lands on Finale;
  - the menu opens and closes by keyboard;
  - **on every route at 320 px and 375 px width:** `document.documentElement.scrollWidth <= clientWidth` (no horizontal scroll);
  - all visible app buttons and links are ≥ 44×44 px.
- Do not add WebKit, axe, `fast-check` or Lighthouse (extended tier).

### 9. CI (`.github/workflows/ci.yml`, SPEC §8.5)

- **`core` job (required):** checkout → setup Node from `.nvmrc` with npm cache → `npm ci` → `typecheck` → `lint` → `test` → `scan:secrets` → `build` → install Playwright Chromium → `e2e`. Upload `playwright-report/` on failure.
- **`submission` job:** `npm ci` → `validate:submission`, with `continue-on-error: true` and a comment that it becomes required in P7.

### 10. README skeleton

Sections:

- what FIVE DAYS is (2–3 sentences, Russian + English);
- live link: `TBD` (placeholder, no invented URL);
- requirements;
- run, test and build commands;
- build modes vs `validate:submission`;
- project map;
- links to `SPEC.md`, `DECISIONS.md`, `AI_WORKLOG.md`.

## Constraints

- Follow SPEC.md. If something is ambiguous, choose the smallest reasonable option, add a `DECISIONS.md` block, and list it in the PR.
- **Do not edit `SPEC.md`.** Do not edit `AI_WORKLOG.md` (the owner maintains it). Only *append* to `DECISIONS.md`.
- No runtime requests to third parties, no analytics, no CDNs, no `dangerouslySetInnerHTML`, no secrets, no `.env` files.
- No dependencies beyond the list in Task 1 without a `DECISIONS.md` block.
- Keep components small and readable. No premature abstractions.

## Definition of done (all must be true)

1. `npm ci && npm run typecheck && npm run lint && npm test && npm run scan:secrets && npm run build && npm run e2e` passes locally.
2. `npm run validate:submission` runs and **fails with the expected P0 messages** (this is correct for P0).
3. All routes reachable; unknown hashes fall back to Intro; the `run` query is preserved through navigation.
4. No horizontal scroll at 320/375 px on any route; the menu is keyboard-operable; focus is visible.
5. `vercel.json` headers present; the built app works under the CSP via `vite preview`.
6. CI workflow present with the `core` job and the non-blocking `submission` job.
7. No P1+ functionality was implemented.

## Report back (PR description)

1. **Summary** of what was implemented, mapped to the SPEC sections above.
2. **Commands run and their results** (paste the actual output tails; don't summarize failures as passes).
3. **Deviations and new `DECISIONS.md` ids** (at least D-021, contrast values).
4. **Screenshots:** Intro and Day 1 at 375 px and 1280 px; the menu open at 375 px.
5. **Known issues / open questions** for the owner.
6. **Draft worklog block** for this session in the SPEC §10.2 format, for the owner to review and paste into `AI_WORKLOG.md`:
   - `actor: codex`;
   - fill only fields you actually know (your model name if you know it; tokens only if your environment reports them);
   - leave `durationMin` as `null` for the owner;
   - list any mistakes you made and corrected during the task under `aiErrors`.

   Do not invent numbers.

Then **stop**. Do not begin Phase 1.
