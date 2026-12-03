# FIVE DAYS — Пять дней, чтобы создать продукт

**Implementation specification · v1.1 · 2026-12-02**

P7.1 updates the approved presentation after the acceptance review. The recruiter
shortcut opens the evidence-led finale directly. The live preview belongs to
Days 1–5, with a release projection and an expandable finale version. Workflow
and Stack use the full content width. The simulation engine, URL format and
preview measurement rules retain their existing contract.

> **v1.1 changes** (from an independent ChatGPT review; applied by Claude Code; owner-approved; decisions D-011…D-020):
> - development builds and strict submission validation are now separate;
> - three kinds of hours are distinguished, and the checkpoints are now cumulative;
> - tests are split into a core tier and an extended tier;
> - there is an honest fallback for the featured case;
> - fixing a missing layer is no longer double-charged;
> - `comparison` and `share` are now mandatory, and the simulation never gates the real app;
> - the worklog uses a single `actor` field, and is lenient in development;
> - links stay as placeholders until they exist;
> - fonts and `SELF_REASONABLE` are confirmed.

| | |
|---|---|
| Status | Approved concept. This is the source of truth for implementation. |
| Implementer | Codex (primary implementation agent) |
| Architect / reviewer | Claude Code |
| Owner | The candidate: makes the final decisions and verifies everything |
| Budget | ~30 working hours total, including content, QA and the worklog |

This document is self-contained. It does not assume access to any previous conversation. If something here is ambiguous, **do not guess silently**. Make the smallest reasonable choice, write it into `DECISIONS.md`, and flag it in the PR description.

Keywords: **MUST** = mandatory for submission. **SHOULD** = strongly expected and cut only via §13. **MAY** = optional enhancement (§14).

---

## 0. Context in one page

**The assignment.** MOX Creative Studio (a creative digital studio: products, websites, AI solutions, business automation) asked candidates for an AI-first Developer role to build an interactive web app showing "why you should work with me". The theme and format are free. The hard requirements are:

1. A working interactive web app with a public link.
2. User actions affect the app's content, state or outcome.
3. At least 3 reasons to hire the candidate come through.
4. It works correctly on desktop and mobile.
5. Architecture fits the scale of the project.
6. It has its own concept; ready-made components are adapted deliberately.
7. No secrets or API keys in client code or the repository.
8. The app contains **AI Workflow** and **Стек** sections.
9. The repository contains `AI_WORKLOG.md` describing the real development process.

**The concept.** FIVE DAYS is an interactive production week. The visitor receives the same constraint the candidate had: **5 days and 30 working hours** to ship this exact product. Over five short "days" they:

1. cut scope;
2. delegate work to AI or do it themselves;
3. review AI output;
4. spend remaining hours on quality;
5. run a **real** automated pre-release check before shipping.

A **live preview** (a miniature of this same application) assembles itself, or visibly breaks, as a direct result of their choices. At release the preview expands into the finale. There, the visitor's week is compared with the candidate's **real** week, built from genuine development evidence.

**What it must communicate (the three reasons):**

1. **Product thinking.** "Я режу scope до того, как он режет релиз." (I cut scope before it cuts the release.)
2. **AI orchestration with critical review.** "AI пишет быстро — я отвечаю за то, что уходит в прод." (AI writes fast; I'm responsible for what reaches production.)
3. **Ownership of quality.** "Качество — это то, что проверено, а не то, что красиво." (Quality is what has been verified, not what looks nice.)

**Honesty principle.** Hours, costs and consequences in the simulation are a *model*. Prompts, AI mistakes, decisions, timings and screenshots shown as evidence are *real*. The UI always distinguishes the two (§3.6).

**The simulation never gates the real application.** Visitor choices change only the simulated run: the preview miniature, the hours, the findings and the personalized finale text. Every real function of FIVE DAYS always works, whatever the visitor chose. That includes the finale comparison, result sharing, AI Workflow, Стек and the menu.

### 0.1 Three kinds of hours (never mix them)

| Term | Meaning | Where it lives |
|---|---|---|
| **Simulated hours** | The visitor's in-app budget (30 h) and task costs, including the owner's approved 25.5 h mapped week | `src/content/scenario.ru.ts` and `MY_WEEK`; always labelled `МОДЕЛЬ` |
| **Planned implementation hours** | This plan's estimate of the real work per phase (§12) | SPEC.md §12; worklog §2 "planned" column |
| **Actual recorded time** | Real time logged per session (`durationMin`) | `AI_WORKLOG.md`; shown separately from the model with the `РЕАЛЬНО` label |

The finale compares the visitor's modeled hours with the owner's approved `MY_WEEK` mapping. Actual time comes from sessions with a recorded duration, and the UI gives the count of sessions with unknown duration. If all durations are unknown, the UI says so explicitly.

---

## 1. Product requirements

### 1.1 Mandatory (MUST)

| ID | Requirement |
|---|---|
| R1 | Deployed at a public HTTPS URL. It opens without login on desktop and mobile browsers. |
| R2 | A full playable journey: Intro → Day 1–5 → Release → Finale. |
| R3 | Visitor choices deterministically change the hours budget, the preview, the pre-flight findings and the finale content. |
| R4 | A live, self-assembling preview reflects the current run state at every step after Intro. |
| R5 | Day 5 runs real DOM-measured quality checks against the rendered preview (§6.4). |
| R6 | The finale shows the three reasons, the shipped result, and the "Ваша неделя / Моя неделя" model comparison with real evidence and a separate recorded-time disclosure. |
| R7 | An **AI Workflow** screen covering all 10 items required by the assignment (§5.6). |
| R8 | A **Стек** screen: technologies, why each was chosen, and what was deliberately not used. |
| R9 | AI Workflow, Стек and GitHub are reachable from every screen in ≤ 1 tap/click (global menu). |
| R10 | «Сразу к разбору проекта» opens the candidate's approved modeled week directly in the Finale. The full playable journey retains the Release transition. |
| R11 | Run state is encoded in the URL. Reloading never loses progress. A finale URL is shareable. |
| R12 | Every evidence item is marked **РЕАЛЬНО** (real) and every simulated element **МОДЕЛЬ** (model) (§3.6). `npm run validate:submission` fails if content claims to be real without linked evidence (§8.4). |
| R13 | Russian is the only UI language for MVP. Copy is natural, not machine-translated. |
| R14 | Works from 320 px to 1920 px wide, on touch and on mouse/keyboard (§7). |
| R15 | No runtime LLM, no database, no analytics, no backend, no third-party runtime requests (§9). |
| R16 | `AI_WORKLOG.md` follows §10. Its structured entries are parsed at build time into the AI Workflow screen. |
| R17 | **Core-tier** automated tests and CI as defined in §8.0. CI is green on `main`. Extended-tier tests are scope-controlled. |
| R18 | `README.md`: what it is, a live link, how to run, how to test, a project map, and links to `AI_WORKLOG.md` and `SPEC.md`. |

### 1.2 Non-functional

**MUST:**

- The app is fully keyboard-operable with visible focus.
- `prefers-reduced-motion` is respected.
- There are no layout breaks or horizontal scroll from 320 px.
- Determinism: the same URL produces the same state, preview and findings.
- It works on current Chrome, Edge, Firefox, Safari / iOS Safari 16+, and Samsung Internet.

**Targets (SHOULD; measured in P7, fixed when cheap, never at the cost of R1–R18):**

- initial JS ≤ 180 KB gzip;
- LCP < 2.5 s on Lighthouse mobile;
- Lighthouse Performance ≥ 90 and Accessibility ≥ 95;
- axe shows no serious/critical violations in the app shell (everything except the intentionally defective preview).

**Priority order when time is short:**

1. MOX mandatory requirements (§0);
2. the core journey;
3. visual quality;
4. core tests;
5. everything else.

### 1.3 Explicit non-goals

- No points, scores, grades, rankings or percentages that rate the visitor.
- No randomness anywhere in the simulation.
- No accounts, no persistence beyond the URL, no tracking.
- Not a game with lives or fail states. Every run reaches Release.

---

## 2. User journey

### 2.1 Flow

```
#/            Intro ──► «Пройти симуляцию» ──► #/day/1 Scope
   │                                         #/day/2 Delegation
   │                                         #/day/3 Review
   │                                         #/day/4 Polish
   │                                         #/day/5 Pre-flight ──► «Выпустить» ──► #/finale (release cue)
   └──► «Сразу к разбору проекта» ──► load MY_WEEK preset ──► #/finale

Global menu (every screen): Путь (journey) · AI Workflow · Стек · GitHub
Direct routes: #/workflow, #/stack (state param preserved when navigating from a run)
```

### 2.2 Timing targets (validated in manual QA with ≥ 2 people who haven't seen it)

| Moment | Target |
|---|---|
| Premise understood | ≤ 10 s |
| First visible consequence in preview | ≤ 30 s from Intro |
| Each day screen | ≤ 40 s typical |
| Full run to finale | 3–5 min |
| Skip path to finale | ≤ 15 s |

### 2.3 Routing rules

- Hash routing (works on any static host without rewrite rules): `#/`, `#/day/1`–`#/day/5`, `#/release`, `#/finale`, `#/workflow`, `#/stack`.
- Run state lives in the query part of the hash: `#/day/3?run=<encoded>` (§4.5).
- **Guards:**
  - Navigating to a day beyond `state.furthest` redirects to `state.furthest`.
  - `#/release` without a run redirects to `#/`.
  - A legacy `#/release` link with a released run resolves to `#/finale` and replaces that history entry. The run and other query fields are preserved.
  - `#/finale` **without** `run` shows the MY_WEEK finale.
  - `#/finale` **with** `run` shows that run's finale.
- Back/forward browser buttons work between days. Users may revisit earlier days and change choices; downstream state is normalized (§3.11).
- Unknown route → Intro, with no error screen.

---

## 3. Screens, mechanics and state transitions

### 3.0 Global shell (all screens)

- **Top bar:**
  - left: wordmark `FIVE DAYS` / `ПЯТЬ ДНЕЙ`;
  - centre (Days 1–5 only): day slate `ДЕНЬ 2 / 5` and hours remaining `Осталось 19 ч из 30`;
  - right: menu button.
- **Menu:** Путь (back to current step) · AI Workflow · Стек · GitHub (external) · `AI_WORKLOG.md` (external, GitHub file).
  - External links come from `src/content/links.ts`. Their values are `null` placeholders until the real repository and deployment exist (§15).
  - While a link is `null`, its menu item is hidden.
  - `validate:submission` fails if any link is still `null`.
- **Main column:** the current step's single focal interaction, plus a primary button `Дальше →` / `Следующий день →` (Next / Next day). When Next is disabled, the reason is shown inline as text, not a tooltip.
- **Preview on Days 1–5:** a sticky right column with an expanded view on desktop, a bottom sheet on mobile (§7).
- **Day transition:** a short slate animation (`ДЕНЬ 3` large type, ≤ 600 ms; fade only with reduced motion).
- **Evening tint:** the page background shifts subtly warmer/darker as hours are spent, via the CSS variable `--progress` = hoursUsed / 30. Text contrast MUST stay ≥ 4.5:1 at `--progress: 1`.

### 3.1 Intro — `#/`

- Identify the author and the MOX assignment. Explain why the author chose an interactive simulation and give the visitor the developer role.
- Headline (display): **«Соберите релиз за пять дней»**. The introduction explicitly labels 30 hours as a model budget.
- Primary button: **«Пройти симуляцию»**. Secondary button: **«Сразу к разбору проекта»** opens the conclusions directly.
- Show a compact five-stage roadmap and an intentional illustration of the product that will take shape after the first decision.

### 3.2 Day 1 — Scope (`#/day/1`)

**Title:** «День 1. Что войдёт в релиз?» (Day 1. What goes into the release?)
**Hint:** «Оценка — если делать всё самому. Завтра решишь, что отдать AI.» (The estimate assumes you do everything yourself. Tomorrow you decide what to give to AI.)

- A grid of feature cards (catalogue in §5.2). Each card shows:
  - title;
  - a one-line summary;
  - the hours estimate (`self` hours);
  - a badge `обязательно` (mandatory) if mandatory, with `mandatoryReason` shown on tap. Examples: «Требование ТЗ» (brief requirement) for core/journey/workflow/stack; «Без этого нет финала» (no finale without it) for comparison/share;
  - its preview block icon.
- **Interaction:** tap a card to toggle kept/cut. Mandatory cards are always kept; tapping one shows the inline reason.
- **New runs:** keep the mandatory features initially. Adding optional ideas changes the estimate and live preview. Restored runs retain their saved scope.
- **Meter:** `Оценка вручную: 41,5 ч / 30 ч` (manual estimate). It turns signal-coloured when over 30, with the text «Не влезает — придётся делегировать или резать» (Doesn't fit — you'll have to delegate or cut).
- **Preview:** each kept feature appears as a grey wireframe block; cut features disappear (stage `wireframe`).
- **Next gate:** Σ `ai` hours of kept features ≤ 30. Otherwise: «Даже с AI не успеть. Вырежи что-нибудь.» (Even with AI it won't fit. Cut something.)

### 3.3 Day 2 — Delegation (`#/day/2`)

**Title:** «День 2. Кто это делает?» (Day 2. Who does this?)

- One row per kept feature with a segmented control: **Я** (`self` h) | **AI** (`ai` h). The default is `self`.
- Each AI option shows the tool it represents (ChatGPT / Codex / Claude Code, from `feature.aiTool`) and a one-line profile.
- **Consequence:** the hours meter updates live.
  - Choosing AI attaches the feature's known failure mode as a *latent defect*. It is not shown yet, but there is a subtle "risk" dot on the row.
  - Hovering or tapping the dot reveals nothing about the defect. Only «Результат AI ещё никто не проверял» (Nobody has checked the AI output yet).
- **Preview:** stage `content`. Wireframes are replaced with real text/content blocks for all kept features. Latent defects are NOT rendered yet; they materialize after Day 3.
- **Next gate:** hoursUsed ≤ 30. Otherwise: «Перебор на N ч. Отдай больше AI или вернись в День 1.» (Over by N h. Give more to AI or go back to Day 1.)

### 3.4 Day 3 — Review (`#/day/3`)

**Title:** «День 3. Что AI сделал на самом деле?» (Day 3. What did AI actually do?)

- **Featured case (always shown first):** `FEATURED_CASE`, attached to the mandatory feature `journey`. Its presentation depends on `FEATURED_CASE.kind` (§5.3):
  - For the historical Back-loop case, the visitor can reenact the old route and compare the fix before opening the original code. The reconstruction has its own controls and leaves real browser history intact. An eligible visitor can include the review in the model after comparing the paths, or use the code puzzle below. Both spend the same model hours.
  - **`visual` or `code`, and `journey` executor = `ai`:** the interactive **Flaw Hunt** (§3.4.1). Its outcome sets `featuredReview`.
  - **`visual` or `code`, and `journey` executor = `self`:** read-only "evidence mode" with the label «Из моей реальной недели — на твою неделю не влияет» (From my real week — doesn't affect your week). It is still explorable: tap to reveal.
  - **`reviewLog` (fallback):** no Flaw Hunt. A real Receipt of a review I actually did, with the honest label «В этот раз AI не ошибся там, где я проверял. Вот что я проверял.» (This time AI wasn't wrong where I checked. Here's what I checked.) `journey` then gets an ordinary review toggle like other features.
- **Other AI-built features:** one review card each.
  - Content: «Проверить: +0,5 ч» (Review: +0.5 h) toggle, the feature name and the tool.
  - Copy describes *what* review means here (e.g. «прогнать на телефоне», "run it on a phone"), never the defect itself.
- **Consequence:**
  - Reviewed features: the latent defect is removed and the review hours are spent.
  - Unreviewed AI features: the defect **materializes** in the preview on leaving Day 3 (stage `assembled`).
- Actions that would exceed the budget are disabled, with the inline reason «Не хватает часов: нужно X, осталось Y» (Not enough hours: need X, Y left).
- **Next gate:** `featuredReview` ≠ `pending` when `journey` is AI-built and the kind is `visual` or `code`.

#### 3.4.1 Flaw Hunt

- **`kind: 'visual'`:** shows a **real screenshot** of the AI output (`/evidence/<file>`) inside a frame, with an expandable «Показать код» (Show code) snippet (plain text, monospace).
- **`kind: 'code'`:** shows the real code/text excerpt as numbered lines. Hotspots are line ranges instead of image rectangles. Everything else is identical.
- Instruction: «Найди проблему. Нажми на неё.» (Find the problem. Tap it.)
- **Hotspots:** rectangles in % coordinates over the image. Exactly one is `correct`; 1–3 are decoys with their own short explanation.
- **Wrong tap:** a short inline note from that decoy's explanation. After 2 wrong taps the button «Подсказка» (Hint) appears and highlights the correct region's quadrant.
- **Correct tap:** reveal a Receipt with:
  - the real prompt excerpt;
  - what the AI did;
  - why it's a problem;
  - how the candidate fixed it;
  - the commit link;
  - actor/model/time/tokens (from the worklog session).
  
  Sets `featuredReview = 'found'` and spends `journey.aiFailure.reviewHours`.
- **«Пропустить ревью»** (Skip review): `featuredReview = 'skipped'`. The defect will materialize. No hours spent.
- **Hours:** if the remaining hours < reviewHours, Skip is the only option and the reason is shown.
- **Keyboard:** hotspots are focusable buttons with `aria-label` describing the region (e.g. «Кнопка "Дальше" внизу экрана»). The screenshot has meaningful `alt`.

### 3.5 Day 4 — Polish (`#/day/4`)

**Title:** «День 4. Остаток часов — на качество» (Day 4. Remaining hours go to quality)

- Five layer toggles (§5.2) with hour costs: Дизайн-система (design system), Моушн (motion), Мобильная адаптация (mobile adaptation), Доступность (accessibility), Автотесты (automated tests).
- Each toggle shows a one-line "what it changes" text.
- **Preview:** each layer visibly applies or removes itself live. A device toggle `Телефон / Компьютер` (Phone / Desktop) is prominent here.
- Disabled if over budget, with the inline reason.
- **Next gate:** none (zero layers is allowed; consequences come on Day 5).

### 3.6 Day 5 — Pre-flight and release (`#/day/5`)

**Title:** «День 5. Проверка перед релизом» (Day 5. Pre-release check)

- Button **«Запустить проверку»** (Run the check). It runs the real checks (§6.4) against hidden measurement instances of the preview at phone width (375) and desktop width (1280).
- A staged reveal (≤ 1.5 s total, instant with reduced motion) groups the five browser measurements and the seven model rules. Results preserve that distinction on pass and finding rows. Browser measurements apply to the simulated preview.
- **Each finding row shows:**
  - title;
  - user impact (one line);
  - detection type: `ИЗМЕРЕНО В DOM` (measured in DOM: real measurement) or `ПРАВИЛО МОДЕЛИ` (model rule: derived from state, e.g. "API key in client bundle");
  - source (which feature/layer caused it);
  - a fix button `Исправить: +N ч` (Fix: +N h) or `Принять риск` (Accept the risk).
- **Fix semantics (no double charge):**
  - A **defect** finding: fixing adds the feature to `fixedDefects` and charges `aiFailure.fixHours`.
  - A **missing-layer** finding: the button reads `Добавить слой: +N ч` (Add layer: +N h) and dispatches `TOGGLE_LAYER`. It charges **only** the layer's hours, through the layers term of the formula. Nothing is added to `fixedDefects`.
- Fixing re-runs the checks automatically.
- **Line:** «Исправлять после релиза дороже, чем проверять до» (Fixing after release costs more than checking before) — reflected in the data: `fixHours > reviewHours` for every defect.
- **Release** remains available before pre-flight. The unchecked action and its confirmation identify the absence of measurements and present predicted risks as model results.
  - If there are unresolved, unaccepted findings, a confirm line appears inline: «Выпустить с N известными проблемами?» (Release with N known issues?) with buttons «Да, выпустить» (Yes, release) / «Назад» (Back).
  - Releasing marks remaining findings as accepted.

**Provenance labels (global rule, R12):**

- Any element whose content is real evidence shows the `РЕАЛЬНО` badge (solid ink, green dot).
- Any modelled number or consequence that could be mistaken for fact shows `МОДЕЛЬ` (dashed outline). This includes hour estimates, failure modes without evidence, and rule-based findings.
- Badges are small and secondary; they must not clutter. One badge per card/row, not per number.

### 3.7 Release

- Confirming a release opens `#/finale` in one history entry. The outcome and an inline release cue appear together. The cue leaves the outcome readable and the controls available.
- Reduced motion renders the cue in its static state. Restored results and the recruiter path open without the cue.
- Legacy `#/release` URLs remain supported under §2.3.

### 3.8 Finale (`#/finale`)

The full journey starts with the visitor's release outcome and model comparison. Both paths show the evidence-backed hiring reasons, contact options and the author's personal note. The recruiter shortcut opens a project overview with hiring reasons near the start. The approved week, released preview and detailed evidence are available there. Both paths retain sharing and replay.

Required content:

1. **Header:** a deterministic release summary distinguishes a clean check, accepted risks, findings and an unchecked release. A saved run carries the plan and the preflight state. Browser measurements are available when the visitor reaches the finale with the original in-memory Day 5 report. A restored finale without the report can direct the visitor back to Day 5 for a fresh measurement.
2. **«Что ушло в релиз»** (What went into the release): the final preview at full size, non-interactive, with a phone/desktop toggle. Plus a list of shipped features, applied layers and known issues (accepted risks).
3. **«Ваша неделя / Моя неделя»** (Your week / My week):
   - **Hours chart:** two horizontal stacked bars use the same scale and categories (Сборка / Ревью / Качество / Исправления). Both are labelled `МОДЕЛЬ`. The owner's approved mapping is 25.5 h (8 / 3.5 / 14 / 0, D-045). A separate `РЕАЛЬНО` row gives worklog time availability (§0.1). On the recruiter path the comparison shows the owner's modeled week and the recorded-time disclosure.
   - **Decision diff:** for each optional feature, a row «Ты: оставил/вырезал · Я: оставил/вырезал — причина» (You: kept/cut · Me: kept/cut — reason), with the real reason from `DECISIONS.md` and a link to evidence. Rows where we differ come first.
   - **«Мои ошибки за неделю»** (My mistakes this week): 2–4 real entries (AI errors *and* my own mistakes) from the worklog.
4. **Three reason cards:** each has the reason title and a 1–2 sentence link to what the visitor just did (templated from their state, e.g. "You cut 4 features on Day 1 — that is exactly …"), plus a link to the supporting real evidence.
5. **CTAs:**
   - «AI Workflow — как это было на самом деле» (AI Workflow — how it really went);
   - «Стек»;
   - «Код на GitHub» (Code on GitHub);
   - «AI_WORKLOG.md»;
   - «Скопировать ссылку на свою неделю» (Copy the link to your week; uses the Clipboard API, falls back to a selectable text field);
   - «Пройти заново» (Start over).
6. **Author's note:** place the approved Russian message beside the contact options. The final thank-you reflects whether the visitor completed the journey or came through the recruiter shortcut.

### 3.9 AI Workflow (`#/workflow`)

Title: «Режиссёрская версия: как AI делал этот сайт — и где ошибался» (Director's cut: how AI built this site — and where it went wrong). Data comes **only** from the generated evidence (§10). Layout:

1. **Summary strip** (real counts, not ratings): sessions; total hours; hours by phase; tools/models used; extensions (MCP, plugins, skills); AI errors recorded; my rewrites; tokens where the tool reported them (otherwise «нет данных», no data).
2. **«Кто что делал»** (Who did what): a responsibility table (ChatGPT / Codex / Claude Code / Я) built from the sessions.
3. **«Как я ставил задачи»** (How I set tasks): the context practice (SPEC.md, DECISIONS.md, repo docs as shared context) plus 3–5 `key: true` prompts shown as Receipts.
4. **Timeline:** filterable by actor, phase and type (`prompt`, `ai-error`, `my-fix`). Each session is a collapsible card.
5. **«Где AI ошибался»** (Where AI went wrong) and **«Что я переписал сам»** (What I rewrote myself): aggregated from `aiErrors` / `myChanges`.
6. **«Как проверял»** (How I verified): verification methods (tests, review, devices, axe, Lighthouse).

Each of the 10 assignment items (§5.6) MUST have a heading with an anchor id so a reviewer can jump to it.

### 3.10 Стек (`#/stack`)

- Groups: Frontend · Библиотеки (libraries) · Тесты и качество (tests and quality) · AI-модели и среды (AI models and environments) · MCP / плагины / скиллы (MCP / plugins / skills) · Хостинг (hosting) · Backend / БД (backend / database).
- Each item has a name and a one-line «почему» (why).
- A distinct column/section **«Сознательно не использовал»** (Deliberately not used), each with a reason:
  - runtime LLM;
  - backend;
  - database;
  - analytics;
  - 3D/WebGL;
  - state library;
  - CMS;
  - router library (if hand-rolled).
- Content lives in `src/content/stack.ru.ts`. It MUST match `package.json` reality; reviewers will check.

### 3.11 Normalization (state transitions on revisit)

When an upstream choice changes, `normalize(state)` (pure, idempotent) MUST:

- remove `executors`, `reviewed`, `fixedDefects` and `accepted` entries for features no longer kept (mandatory features are never removed from `kept`);
- remove `reviewed` / `fixedDefects` entries for features whose executor changed to `self`;
- reset `featuredReview` to `pending` if `journey`'s executor changed;
- drop `fixedDefects` / `accepted` entries whose finding no longer exists (e.g. an accepted missing-layer finding after the layer is enabled);
- if hoursUsed > 30 after an upstream change, set `furthest` back to the earliest step whose gate fails. The UI routes the user there with an inline note «Изменение в Дне N сдвинуло план» (A change on Day N shifted the plan);
- reset the Day 5 check results (it must be re-run).

---

## 4. Architecture

### 4.1 Principles

- Static SPA, no server. All logic is client-side and deterministic.
- **Content is data, logic is pure, UI is thin.** Scenario numbers and copy live in `src/content/`. Rules live in `src/engine/` (pure TS, no React). Screens read selectors and dispatch actions.
- The URL is the single persistent store.
- Small, boring, testable. No abstraction without a second use.

### 4.2 Stack (fixed)

| Area | Choice | Note |
|---|---|---|
| Build | Vite (latest stable) | |
| UI | React 18+ with TypeScript `strict` | |
| Styling | CSS Modules + global tokens (`tokens.css`) | No Tailwind (keeps the preview's layer CSS explicit and readable) |
| Motion | `motion` (Framer Motion) | Only for layout/release transitions; everything else is CSS transitions |
| Validation | `zod` | Scenario, URL state, evidence |
| Worklog parsing | `yaml` (build-time only) | |
| Fonts | `@fontsource-variable/onest`, `@fontsource/jetbrains-mono` (Cyrillic + Latin subsets) | Self-hosted |
| Unit tests | Vitest | Plus `@testing-library/react` for a few components |
| Property tests | `fast-check` | Extended tier (§8.0); added in P1 only if time allows |
| E2E | Playwright: Chromium desktop + Chromium mobile viewport (core); WebKit iPhone emulation + `@axe-core/playwright` (extended) | |
| Lint/format | ESLint (typescript-eslint, react-hooks, jsx-a11y) + Prettier | |
| Routing | Hand-rolled hash router hook (~60 lines) | |
| CI | GitHub Actions | |
| Hosting | Vercel (primary); fallback static host prepared (§9.4) | |

No other runtime dependencies without a `DECISIONS.md` entry.

### 4.3 Directory structure

```
five-days/
├─ AI_WORKLOG.md              # real process log, parsed at build (§10)
├─ DECISIONS.md               # decision records, parsed at build (§10.3)
├─ SPEC.md                    # this file
├─ README.md
├─ docs/
│  ├─ prompts/                # full verbatim long prompts, referenced from the worklog
│  └─ screenshots/            # milestone screenshots (also used by My Week)
├─ public/
│  └─ evidence/               # images used in the app (Flaw Hunt screenshots, etc.)
├─ scripts/
│  ├─ build-evidence.ts       # parses AI_WORKLOG.md + DECISIONS.md → src/content/generated/evidence.json (lenient)
│  └─ validate-submission.ts  # strict final checks (§8.4); run via `npm run validate:submission`
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx                 # shell, route switch
│  ├─ app/
│  │  ├─ useHashRoute.ts
│  │  ├─ runUrl.ts            # encode/decode run state ↔ URL
│  │  └─ RunProvider.tsx      # useReducer + URL sync
│  ├─ engine/                 # pure TS, no React imports
│  │  ├─ types.ts
│  │  ├─ actions.ts
│  │  ├─ reducer.ts
│  │  ├─ normalize.ts
│  │  ├─ selectors.ts         # hours, gates, latent/active defects, previewState, predictedFindings
│  │  ├─ presets.ts           # MY_WEEK, plus test presets
│  │  └─ __tests__/
│  ├─ content/
│  │  ├─ scenario.ru.ts       # features, layers, defects, budget
│  │  ├─ featuredCase.ru.ts
│  │  ├─ copy.ru.ts           # all UI strings
│  │  ├─ reasons.ru.ts
│  │  ├─ stack.ru.ts
│  │  ├─ links.ts             # GITHUB_URL, WORKLOG_URL, SITE_URL — null placeholders until they exist
│  │  ├─ schema.ts            # zod schemas for all content
│  │  ├─ evidence.ts          # typed accessor for generated evidence
│  │  └─ generated/           # gitignored; produced by scripts/build-evidence.ts
│  ├─ preview/
│  │  ├─ Preview.tsx          # renders a mini app from PreviewState
│  │  ├─ blocks/              # one component per preview block
│  │  ├─ layers/              # base.css, design.css, motion.css, mobile.css, a11y.css
│  │  ├─ defects.css          # defect styles, gated by data attributes
│  │  └─ DeviceFrame.tsx      # phone/desktop frame + scaling
│  ├─ qa/
│  │  ├─ checks/              # overflow.ts, contrast.ts, tapTarget.ts, altText.ts, accessibleName.ts
│  │  ├─ ruleChecks.ts        # model-rule findings derived from state
│  │  ├─ runPreflight.ts      # mounts measurement instances, runs checks, maps to findings
│  │  └─ __tests__/
│  ├─ screens/                # Intro, Day1Scope … Day5Preflight, Release, Finale, Workflow, Stack
│  ├─ components/             # TopBar, Menu, DaySlate, FeatureCard, ExecutorToggle, ReviewCard,
│  │                          # FlawHunt, LayerToggle, PreviewDock, PreviewSheet, FindingRow,
│  │                          # Receipt, ProvenanceBadge, HoursMeter, WeekComparison, ReasonCard
│  └─ styles/
│     ├─ tokens.css
│     ├─ global.css
│     └─ fonts.ts
├─ e2e/
│  ├─ journey.spec.ts
│  ├─ mobile.spec.ts
│  ├─ preflight-consistency.spec.ts
│  ├─ a11y.spec.ts
│  └─ url-state.spec.ts
├─ .github/workflows/ci.yml
├─ vercel.json                # security headers (§9)
└─ package.json
```

### 4.4 Data flow

```
URL (#/day/N?run=…) ──decode+validate──► RunState ──normalize──► reducer(state, action) ──► RunState
                                                    │                                        │
                                              selectors.ts                              encode → URL (replaceState
                                                    │                                    within a day, pushState on step change)
                    ┌───────────────┬───────────────┼────────────────┐
              hoursUsed/Left   gates/reasons   PreviewState    predictedFindings
                    │                               │                │
                 TopBar                         <Preview/>     Day 5 runPreflight ──► measured findings
                                                                       (DOM) ── reconciled with predicted (§6.4)
```

### 4.5 URL encoding

- Format: `run=v1.<base64url(JSON)>`. Arrays are sorted, keys short (the mapping is documented in `runUrl.ts`).
- Decode: base64url → JSON → zod → normalize.
- On any failure: start a fresh run and show a one-line inline notice «Ссылка устарела — начнём заново» (The link is outdated — let's start over). Never crash.
- URL length MUST stay < 1,000 characters for any reachable state (tested).

---

## 5. Data models and scenario

### 5.1 Types (`src/engine/types.ts`)

> Shapes are normative. Field names may be adjusted only via `DECISIONS.md`.

```ts
export type StepId = 'intro' | 'day1' | 'day2' | 'day3' | 'day4' | 'day5' | 'finale';
export type Executor = 'self' | 'ai';
export type AiTool = 'chatgpt' | 'codex' | 'claude-code';
export type Provenance = 'real' | 'model';

export type FeatureId =
  | 'core' | 'journey' | 'workflow' | 'stack' | 'comparison' | 'share'   // mandatory
  | 'chat' | 'scene3d' | 'darkTheme' | 'english' | 'sound' | 'onboarding'; // optional (simulation only)

export type LayerId = 'design' | 'motion' | 'mobile' | 'a11y' | 'tests';

export type CheckId =
  | 'overflow' | 'contrast' | 'tapTarget' | 'altText' | 'accessibleName'   // DOM-measured
  | 'secretInClient' | 'bundleBudget' | 'mixedLanguage' | 'autoplayAudio'
  | 'noSkip' | 'stateLost' | 'noTests';                                    // model rules

export type DefectId = `${FeatureId}Defect`;   // exactly one failure mode per feature

export interface Feature {
  id: FeatureId;
  title: string;            // RU
  summary: string;          // RU, one line
  mandatory: boolean;
  mandatoryReason?: string; // RU, e.g. «Требование ТЗ: раздел AI Workflow»
  hours: { self: number; ai: number };   // multiples of 0.5 — SIMULATED hours
  aiTool: AiTool;           // which tool the simulation attributes the task to (not a worklog field)
  aiFailure: {
    defect: DefectId;
    check: CheckId;
    title: string;          // RU, shown only once materialized
    impact: string;         // RU, one line user impact
    reviewHint: string;     // RU, what "review" means for this task (shown on Day 3)
    reviewHours: number;
    fixHours: number;       // MUST be > reviewHours
    provenance: Provenance; // 'model' until linked to a real worklog event
    evidenceId?: string;    // required when provenance === 'real'
  };
  previewBlock: PreviewBlockId;
}

export interface Layer {
  id: LayerId;
  title: string; summary: string; hours: number;
  missingFinding?: { check: CheckId; title: string; impact: string }; // finding when layer is OFF
}

export type FeaturedReview = 'pending' | 'found' | 'skipped';

export interface RunState {
  v: 1;
  mode: 'play' | 'myWeek';
  step: StepId;
  furthest: StepId;
  kept: FeatureId[];                         // always includes mandatory
  executors: Partial<Record<FeatureId, Executor>>;
  reviewed: FeatureId[];                     // AI features reviewed on Day 3 (excl. journey)
  featuredReview: FeaturedReview;
  layers: LayerId[];
  fixedDefects: FeatureId[];                 // defect findings fixed on Day 5 (missing-layer findings are
                                             // resolved by adding the layer to `layers`, never listed here)
  accepted: FindingKey[];                    // findings accepted (explicitly or at release)
  preflightRun: boolean;                     // reset by normalize on upstream change
}

export type FindingSource =
  | { kind: 'defect'; feature: FeatureId }
  | { kind: 'missingLayer'; layer: LayerId };

export type FindingKey = string;  // `${kind}:${id}`, e.g. 'defect:core', 'missingLayer:mobile'

export interface Finding {
  key: FindingKey;
  check: CheckId;
  detection: 'dom' | 'rule';
  source: FindingSource;
  title: string; impact: string;
  fixHours: number;          // defect: aiFailure.fixHours; missingLayer: layer.hours (charged via `layers`)
  status: 'open' | 'fixed' | 'accepted';
  measured?: boolean;        // DOM findings: confirmed by real measurement
}

export type PreviewStage = 'empty' | 'wireframe' | 'content' | 'assembled';
export type PreviewBlockId =
  | 'header' | 'hero' | 'journey' | 'workflow' | 'stack' | 'comparison'
  | 'share' | 'chat' | 'scene3d' | 'themeToggle' | 'langToggle' | 'soundToggle' | 'onboarding' | 'footer';

export interface PreviewState {
  stage: PreviewStage;
  blocks: PreviewBlockId[];
  layers: LayerId[];
  defects: DefectId[];       // materialized & not fixed
  device: 'phone' | 'desktop';
}
```

### 5.2 Scenario catalogue (`src/content/scenario.ru.ts`), initial values

`BUDGET_HOURS = 30` (simulated hours, §0.1). All hours are **initial and tunable** in Phase 1, but the invariants in §8.2 MUST hold after tuning. Copy is a draft; the owner finalizes it.

Mandatory features are the ones the real application actually has, so they can't be cut in the simulation. Optional features are tempting extras that exist **only** in the simulation and the preview.

| id | Title (RU) | Mand. | self | ai | aiTool | check (defect) | review | fix | Preview block |
|---|---|---|---|---|---|---|---|---|---|
| core | Каркас, деплой, публичная ссылка (skeleton, deploy, public link) | ✔ | 3 | 1 | codex | overflow (fixed-width element breaks phone layout) | 0.5 | 1.5 | header + footer |
| journey | Сценарий и механики (scenario and mechanics) | ✔ | 7 | 3 | codex | **featured case** (initially tapTarget) | 1 | 2 | journey |
| workflow | Раздел AI Workflow (AI Workflow section) | ✔ | 3 | 1.5 | claude-code | contrast (secondary text too light) | 0.5 | 1 | workflow |
| stack | Раздел «Стек» (Stack section) | ✔ | 1 | 0.5 | chatgpt | altText (logos without alt) | 0.5 | 1 | stack |
| comparison | Финал «Твоя неделя / Моя неделя» (finale comparison) | ✔ | 3 | 1.5 | codex | accessibleName (icon button without name) | 0.5 | 1 | comparison |
| share | Ссылка на результат (result link) | ✔ | 1 | 0.5 | codex | stateLost (link doesn't restore state) | 0.5 | 1 | share |
| chat | AI-чат с посетителем (AI chat with the visitor) | | 8 | 3 | codex | secretInClient (API key would ship in bundle) | 1.5 | 3 | chat |
| scene3d | 3D-сцена на главной (3D scene on the home page) | | 6 | 2.5 | codex | bundleBudget (page weight over budget) | 1 | 2 | scene3d |
| darkTheme | Тёмная тема (dark theme) | | 2 | 1 | codex | contrast (dark-mode text unreadable) | 0.5 | 1 | themeToggle |
| english | Английская версия (English version) | | 3 | 1 | chatgpt | mixedLanguage (untranslated strings) | 0.5 | 1 | langToggle |
| sound | Звуковое оформление (sound design) | | 2 | 0.5 | codex | autoplayAudio (sound starts without consent) | 0.5 | 1 | soundToggle |
| onboarding | Анимированный онбординг (animated onboarding) | | 2.5 | 1 | codex | noSkip (onboarding can't be skipped) | 0.5 | 1 | onboarding |

Totals: mandatory (6) self 18 / ai 8; optional (6) self 23.5 / ai 9. All 12 by hand = 41.5 h.

`SELF_REASONABLE = ['stack', 'share']` (confirmed, D-020). For these, `ai + reviewHours = self`, so doing it yourself costs the same and carries no risk.

**Sanity check of the initial numbers against §8.2** (to be re-verified by the balance tests):

- B1: all 12 features via AI without review = 17 h, plus all layers 14 h = 31 h > 30.
- B2: mandatory via AI + review = 11.5 h, + `darkTheme` and `sound` via AI + review = 2.5 h, + all layers 14 h = 28 h, zero findings.
- B3: all-self mandatory 18 h + `darkTheme` 2 h + `sound` 2 h + `design` 4 h = 26 h.
- B4: mandatory via AI without review → 6 defect findings.
- B6: holds for every feature; `stack` and `share` are exactly at equality.

**Layers:**

| id | Title | hours | When OFF → finding |
|---|---|---|---|
| design | Дизайн-система (design system) | 4 | none (preview looks raw: honest browser defaults) |
| motion | Моушн (motion) | 2 | none |
| mobile | Мобильная адаптация (mobile adaptation) | 3 | `overflow` (DOM) at phone width |
| a11y | Доступность (accessibility) | 2 | `contrast` (DOM): base secondary text below 4.5:1 |
| tests | Автотесты (automated tests) | 3 | `noTests` (rule): «Регрессии некому ловить» (nothing catches regressions) |

**Hours formula:**

```
hoursUsed = Σ_{f ∈ kept} hours[f][executor(f) ?? 'self']
          + Σ_{f ∈ reviewed} f.aiFailure.reviewHours
          + (featuredReview === 'found' ? journey.aiFailure.reviewHours : 0)
          + Σ_{l ∈ layers} l.hours
          + Σ_{f ∈ fixedDefects} f.aiFailure.fixHours
```

A missing-layer finding is resolved by enabling the layer. Its cost is counted **once**, in the layers term. A unit test MUST assert that resolving a missing-layer finding increases `hoursUsed` by exactly `layer.hours`.

**Materialized defects** (after Day 3): AI-built kept features that are not reviewed (for `journey` with a `visual`/`code` featured case: `featuredReview !== 'found'`), minus `fixedDefects`.

**Predicted findings:** one per materialized defect, plus one per missing layer that has `missingFinding`.

### 5.3 Featured case (`src/content/featuredCase.ru.ts`)

```ts
export interface FeaturedCase {
  provenance: 'real' | 'placeholder';
  kind: 'visual' | 'code' | 'reviewLog';
  evidenceId?: string;               // worklog session id; required when real
  screenshot?: { src: string; alt: string; width: number; height: number };  // required for 'visual'
  code?: { language: string; text: string };   // required for 'code'; optional excerpt for 'visual'
  hotspots?: Array<{ id: string;
                     rect?: { x: number; y: number; w: number; h: number };  // 'visual': % of image
                     lines?: { from: number; to: number };                   // 'code': line range
                     correct: boolean; label: string; explanation: string }>; // not used for 'reviewLog'
  promptExcerpt: string; whatAiDid: string; whyProblem: string; howFixed: string;
  // for 'reviewLog': whyProblem/howFixed describe what was checked and what was found (possibly nothing)
  commitUrl?: string;
  defectCheck: CheckId;              // which check the journey defect triggers in the preview
}
```

- Ships initially as `provenance: 'placeholder'` with neutral dummy content. This is fine for development and preview deployments.
- `validate:submission` fails while it is a placeholder (§8.4).
- The defect that `journey` produces in the preview is always the simulated failure mode `defectCheck`, labelled `МОДЕЛЬ`. If the real case's natural defect isn't one of the DOM checks, map it to the closest check and record the mapping in `DECISIONS.md`.

**Honest selection ladder.** Take the first option that real evidence supports:

1. **`visual`:** a real AI output that was visibly wrong in the UI, with a screenshot captured at the time.
2. **`code`:** a real AI mistake in code, a spec or data, shown as the real excerpt. A known candidate already exists: the inconsistent balance numbers in the first SPEC draft (worklog session `s-2026-12-02-03`).
3. **`reviewLog`:** if no suitable AI mistake exists, show a real review I performed and what it checked, even if it found nothing.

**Never:**

- stage, provoke or reconstruct an AI mistake for the purpose of showing it;
- edit a screenshot or excerpt beyond cropping and redaction;
- present a mistake from another project as if it were from this one.

Record the choice and the reason in `DECISIONS.md`.

### 5.4 Presets (`src/engine/presets.ts`)

- `MY_WEEK`: the candidate's real choices, expressed in the model. **Filled in Phase 6** from `DECISIONS.md`. It must be feasible (§8.2) and is labelled «Моя неделя, переложенная на модель» (My week, translated into the model).
  - Until then it is a valid placeholder preset with `MY_WEEK_FINAL = false`, so the skip path works in development and preview deployments.
  - While `MY_WEEK_FINAL = false`, the finale shows a small dev-only notice «Черновик: моя неделя ещё не заполнена» (Draft: my week isn't filled in yet).
  - `validate:submission` fails while `MY_WEEK_FINAL = false`.
- Test presets: `ALL_SELF_MIN`, `ALL_AI_NO_REVIEW`, `BALANCED_CLEAN`, `MAX_FEATURES` (used in tests and e2e).

### 5.5 Reasons (`src/content/reasons.ru.ts`)

Three objects, each with:

- `id`;
- `title`;
- `body` (static);
- `personalize(state) → string | null`: a deterministic sentence linking to the visitor's run;
- `evidenceIds[]`.

### 5.6 AI Workflow coverage map (required by the assignment)

| # | Assignment item | Source field(s) | Anchor |
|---|---|---|---|
| 1 | Tools and models | `session.actor`, `session.model` | `#tools` |
| 2 | Plugins, connectors, MCP, skills | `session.extensions` | `#extensions` |
| 3 | Tasks delegated to AI | `session.task` | `#tasks` |
| 4 | How context was built and tasks set | `session.context` + narrative | `#context` |
| 5 | Key prompts | `session.prompt` where `key: true` | `#prompts` |
| 6 | How results were verified and refined | `session.verification` | `#verification` |
| 7 | Where AI was wrong or weak | `session.aiErrors` | `#ai-errors` |
| 8 | What I changed or rewrote myself | `session.myChanges` | `#my-changes` |
| 9 | Time of main stages | `session.durationMin` by `phase` (actual recorded time; planned hours shown separately from worklog §2) | `#time` |
| 10 | Tokens used (if available) | `session.tokens` | `#tokens` |

---

## 6. Preview and quality checks

### 6.1 Preview rendering

- `<Preview state={PreviewState} />` renders a **mini version of FIVE DAYS**: header (wordmark plus toggles for kept features), hero, one block per kept feature, footer.
- Content is short and static. It is a believable miniature, not a functional copy.
- **Root element:**

  ```html
  <div data-preview
       data-stage="content"
       data-layer-design="on" data-layer-mobile="off" …
       data-defect-core="on" …>
  ```

- **CSS strategy:**
  - `layers/base.css`: honest, readable browser-default-like styles (system serif, default margins, no colors). "Raw" must look *intentionally raw*, not broken.
  - Each `layers/<id>.css` applies only under `[data-layer-<id>="on"]`, scoped inside `[data-preview]`.
  - `defects.css`: each defect is a small, real implementation under `[data-defect-<feature>="on"]`. Examples:
    - core: a `min-width: 420px` banner;
    - workflow: `color` with insufficient contrast;
    - stack: `<img>` rendered without `alt` (implemented in JSX, not CSS);
    - comparison: an icon-only `<button>` without accessible name;
    - journey: buttons at 18×18 px.
- **Responsiveness:**
  - The preview root is a CSS **size container** (`container-type: inline-size; container-name: preview`).
  - `mobile.css` uses `@container preview (max-width: 600px)`.
  - When `mobile` is OFF there is no adaptation, so overflow at phone width is **real**.
- **Stage rendering:**
  - `empty`: frame + cursor;
  - `wireframe`: grey blocks with labels;
  - `content`: text content, base layer only, no defects;
  - `assembled`: + layers + materialized defects.
  - Day 4 and later use `assembled`. Day 3 shows `content`, and defects appear on entering Day 4.
- **Motion:**
  - Block appearance/disappearance uses short opacity/translate transitions (motion layer affects only the *preview's* internal transitions).
  - App-level transitions follow §11.4.

### 6.2 Device frame

- **Phone frame:** internal width 375 px. **Desktop frame:** internal width 1280 px.
- The frame is scaled with `transform: scale()` to fit the available space. Layout width stays the internal width, so container queries evaluate correctly.
- Toggle `Телефон / Компьютер`. The default is phone on mobile viewports and desktop on ≥ 1200 px.

### 6.3 Interaction inside the preview

The preview is **inert** (`inert` attribute plus `aria-hidden` on the visual instance; an adjacent text summary is announced instead): «Превью: 7 блоков, слои: дизайн, мобильная. Известные дефекты: 2.» (Preview: 7 blocks, layers: design, mobile. Known defects: 2.) This prevents its intentional defects from polluting the app's accessibility tree.

### 6.4 Pre-flight (`src/qa/`)

**Measurement:**

- `runPreflight(state)` mounts two **hidden measurement instances** of `<Preview>` (phone 375, desktop 1280).
- They are positioned off-screen (`position: fixed; left: -10000px; visibility: visible`, `aria-hidden`), at **unscaled** size, stage `assembled`.
- Wait two animation frames, run the checks, unmount.

**DOM checks** (each a pure function taking an `Element` root and returning violations with element references):

| Check | Rule |
|---|---|
| `overflow` | phone instance: any element whose right edge > container right edge + 1 px, or root `scrollWidth > clientWidth + 1` |
| `contrast` | text-bearing elements: compute the WCAG 2.x contrast of `color` vs. the effective background (walk ancestors to the first non-transparent `background-color`; skip elements with background images). Threshold 4.5:1 (3:1 for ≥ 24 px, or ≥ 18.66 px bold) |
| `tapTarget` | phone instance: interactive elements (`a, button, [role=button], input`) with a bounding box < 24×24 CSS px (WCAG 2.2 AA minimum) |
| `altText` | `img` without an `alt` attribute (empty `alt` is allowed for decorative images) |
| `accessibleName` | `button, a, [role=button]` with no text content, `aria-label` or `aria-labelledby` |

**Rule checks** (`ruleChecks.ts`):

- `secretInClient`, `bundleBudget`, `mixedLanguage`, `autoplayAudio`, `noSkip`, `stateLost`, `noTests`.
- Derived purely from state. Always labelled `ПРАВИЛО МОДЕЛИ`, with a one-line note on how this is checked in the real project (e.g. "в реальном проекте: gitleaks в CI", in the real project: gitleaks in CI).

**Reconciliation:**

- Predicted findings come from selectors (§5.2). Measured DOM violations are grouped by check and attributed to sources via the `data-source="defect:core"` / `data-source="layer:mobile"` attributes that preview blocks and defect elements MUST carry.
- **Predicted and measured** → show, `measured: true`.
- **Predicted, not measured** → do not show. In dev builds, log `console.error('[preflight] predicted but not measured', key)`.
- **Measured, not predicted** → show as «Неожиданная находка» (Unexpected finding) with source "сам интерфейс" (the interface itself), no fix button, only Accept. In dev builds, log an error. (E2E ensures this never happens; §8.3.)

---

## 7. Mobile behaviour

| Viewport | Layout |
|---|---|
| < 768 px | Single column. Preview = bottom sheet. Top bar compact (wordmark short `5Д`, hours as `19/30 ч`). |
| 768–1199 px | Main column 60% + preview column 40% (sticky). |
| ≥ 1200 px | Main max-width ~680 px + preview column ~42% (sticky, vertically centred). |

**Bottom sheet (mobile):**

- **Collapsed ("peek"):** 72 px high. It shows a mini thumbnail, «Открыть макет» and a status line describing the current preview.
- **Change pulse:** when the preview state changes, the sheet pulses once (signal-coloured edge, 400 ms; none with reduced motion), and the status line updates. The text change is announced via `aria-live="polite"`.
- **Expand/collapse:** tap the sheet or its handle. Expanded height is `85dvh`. **No drag required** (swipe MAY be added). It traps focus while open, Esc/back button closes it, and the background scroll is locked.
- **Safe areas:** respects `env(safe-area-inset-bottom)`. Main content has bottom padding = peek height, so nothing is hidden behind the sheet.
- **Landscape phones (height < 500 px):** peek 64 px.

**General mobile rules:**

- Use `dvh`/`svh`, never raw `100vh`.
- All app controls ≥ 44×44 px.
- No hover-only information; inline text replaces tooltips.
- Inputs/controls ≥ 16 px font (avoids iOS zoom).
- No horizontal scroll in the app shell at 320 px (tested).
- Flaw Hunt: the image is zoomable via a tap-to-enlarge modal; hotspots scale with the image (percentage positioning).
- Day 1 cards: 1 column under 480 px, 2 columns from 480 px.

---

## 8. Testing strategy and acceptance criteria

### 8.0 Test tiers

Testing serves the product; it must not crowd out the journey or visual quality.

**Core tier (MUST, part of R17):**

- typecheck and lint;
- the engine unit tests in §8.1, including the hours formula, the no-double-charge test, normalize rules and the URL round-trip;
- the balance invariants B1–B6, as plain exhaustive loops (no `fast-check` needed);
- DOM check unit tests for `overflow`, `contrast`, `altText`;
- one e2e smoke test: Intro → Days 1–5 → Finale on Chromium desktop and a Chromium mobile viewport (375 px), plus the skip path;
- one preflight-consistency e2e test for a single preset (`ALL_AI_NO_REVIEW`);
- a simple secret-pattern scan.

CI runs all of these.

**Extended tier (scope-controlled; add in P7 or earlier only when ahead):**

- `fast-check` random action sequences;
- WebKit/iPhone emulation;
- axe on every screen;
- preflight consistency for all presets;
- full `url-state` and `mobile` suites;
- gitleaks over the full history in CI;
- Lighthouse thresholds.

### 8.1 Unit (Vitest)

- `reducer` / `normalize`: every action; normalization rules from §3.11; `normalize(normalize(s)) === normalize(s)`.
- `selectors`: the hours formula, gates, materialized defects, predicted findings, preview state per stage.
- **No double charge:** resolving a missing-layer finding raises `hoursUsed` by exactly `layer.hours`; `fixedDefects` never contains a layer.
- **Simulation never gates the app:** for every preset, the finale data includes the comparison and share sections and the menu links (when non-null).
- `runUrl`: round-trip encode/decode for all presets; garbage input returns a fresh run (no throw).
- `content/schema`: the scenario validates; every `fixHours > reviewHours`; every `provenance: 'real'` has an `evidenceId` that exists in the generated evidence. A missing `evidenceId` is a **warning** in dev/build and an **error** in `validate:submission`.
- `qa/checks`: each DOM check against small hand-made fixtures. Contrast math is tested against known WCAG pairs (e.g. #777 on #fff ≈ 4.48:1 → fail).
- `scripts/build-evidence`: valid fixture → JSON; malformed fixture → a descriptive error with line number.

### 8.2 Balance tests (core) and property tests (extended)

**Extended tier:** random action sequences with `fast-check` (≥ 1,000 runs, fixed seed):

- `hoursUsed` never exceeds 30 in any state at or after Day 3.
- Every state reachable through the UI rules can reach Release (no dead ends).
- Gates are consistent: if `canAdvance(step)` is false, its `reason` is a non-empty string.
- The encoded URL is < 1,000 chars.

**Balance invariants (core tier).** Exhaustive over the 2⁶ optional-feature subsets with deterministic executor strategies (all-self, all-AI, all-AI + review), as plain loops:

- **B1.** No run can have every feature + every layer within budget.
- **B2.** There exists a run with ≥ 2 optional features that ships with **zero** findings.
- **B3.** An all-`self` run fits all mandatory features, the two cheapest optional features and at least one layer.
- **B4.** Mandatory features built by AI without any review produce ≥ 3 findings on Day 5, whatever layers are chosen.
- **B5.** `MY_WEEK` is feasible and valid.
- **B6.** For every feature not in `SELF_REASONABLE`, `ai + reviewHours < self`. For every feature in it, `ai + reviewHours >= self`. `SELF_REASONABLE` has ≥ 2 entries, so "always use AI" isn't trivially optimal.

### 8.3 E2E (Playwright)

Core tier: `journey.spec` on Chromium desktop and the Chromium 375 px viewport, plus `preflight-consistency.spec` for a single preset. Everything else in this table is extended tier.

| Spec | Covers |
|---|---|
| `journey.spec` | Full run with `BALANCED_CLEAN` choices made via the UI on desktop: preview changes at each day; finale shows 3 reasons, comparison, CTAs; skip path reaches finale in ≤ 3 interactions. |
| `mobile.spec` | Same run on iPhone (WebKit) and Pixel (Chromium) emulation: bottom sheet peek/expand/close; no horizontal scroll at 320 px and 375 px on every screen; all app tap targets ≥ 44 px. |
| `preflight-consistency.spec` | For each preset, Day 5 measured DOM findings **exactly equal** the predicted DOM findings (no unexpected, no missing). |
| `url-state.spec` | Reload on every step keeps state; a copied finale URL reproduces the finale; a corrupted `run` param starts fresh with a notice; forward deep links redirect to `furthest`. |
| `a11y.spec` | axe on every screen, **excluding** `[data-preview]` and the hidden measurement instances: no serious/critical violations; keyboard-only completion of the journey including Flaw Hunt. |

### 8.4 Build modes and submission validation

Development and preview deployments MUST work from Phase 0 onwards. They must not depend on final evidence, links or presets.

| Command | Purpose | Fails on | Warns on |
|---|---|---|---|
| `npm run dev` / `npm run build` | development and preview deployments (Vercel builds with `npm run build`) | TypeScript/build errors; malformed YAML or schema-invalid blocks in `AI_WORKLOG.md` / `DECISIONS.md`; duplicate ids; secret patterns in `src/` | placeholders, `TODO` values, missing `promptFile`, missing `evidenceId`, `null` links |
| `npm run validate:submission` | strict, final-submission gate (run manually in P7 and as a separate CI job allowed to fail until P7) | everything `build` fails on, **plus**: `FEATURED_CASE.provenance === 'placeholder'`; `MY_WEEK_FINAL === false`; any `provenance: 'real'` without an existing `evidenceId`; any link in `links.ts` still `null`; any `TODO` left in worklog/decision blocks or narrative sections 1–8; any `promptFile` path that doesn't exist; any worklog block missing required fields (`id`, `date`, `phase`, `actor`, `task`, `outcome`, `provenance`) | — |

If no worklog file exists at all, evidence generation produces an empty, valid `evidence.json`. Development never blocks on missing evidence.

### 8.5 CI (`.github/workflows/ci.yml`)

- **Core job (required, from P0):** install → `typecheck` → `lint` → `test` → `build` → core e2e (Chromium desktop + mobile viewport) → secret-pattern scan. Upload the Playwright report on failure.
- **Submission job (from P0, `continue-on-error: true` until P7):** `npm run validate:submission`.
- **Extended job (added when the extended tier is implemented):** WebKit, axe, gitleaks over the full history.

### 8.6 Manual QA checklist (owner, before submission)

- [ ] Real iPhone (Safari) and real Android (Chrome): full run, skip path, bottom sheet, Flaw Hunt.
- [ ] Desktop Chrome, Firefox, Safari: full run.
- [ ] Lighthouse mobile on the production URL (targets: Perf ≥ 90, A11y ≥ 95, Best Practices ≥ 95; record the actual numbers).
- [ ] `npm run validate:submission` passes.
- [ ] The production URL opens from a **Russian network** (ask someone in Russia or use a reliable checker). If blocked or slow → switch to the fallback host (§9.4).
- [ ] Two people who haven't seen it: time to premise, total time, can they name 3 reasons afterwards?
- [ ] Copy read aloud in full; no machine-translation smell; no English leftovers in the UI.
- [ ] `AI_WORKLOG.md` complete; numbers in the app match the worklog.
- [ ] Repository: README, no secrets, no leftover template files, meaningful commit history.

### 8.7 Acceptance criteria (definition of done for submission)

1. All R1–R18 satisfied; core CI green on `main`; `npm run validate:submission` passes.
2. §8.6 fully checked.
3. Every reason card links to at least one real evidence item.
4. AI Workflow shows all 10 coverage items with anchors.
5. Nothing in the UI rates the visitor.

---

## 9. Security and privacy

1. **No secrets exist in this project.** No API keys, tokens or `.env` values are needed. Any future `VITE_*` variable is public by definition and MUST NOT hold secrets.
2. `.gitignore` includes `.env*`, `*.local`, `src/content/generated/`, `playwright-report/`, `test-results/`.
3. **Secret scanning:** a pattern scan in the core CI job, and gitleaks over the full history in the extended job (§8.5). If a secret is ever committed: rotate it, purge it from history, and document the incident in the worklog.
4. **Headers** (via `vercel.json`, mirrored on the fallback host where possible):
   - `Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'` (`'unsafe-inline'` for styles only if required by the motion library; verify and document);
   - `X-Content-Type-Options: nosniff`;
   - `Referrer-Policy: strict-origin-when-cross-origin`;
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
5. **No third-party runtime requests:** fonts self-hosted, no CDNs, no analytics, no embeds. External links use `rel="noopener noreferrer"`.
6. **No `dangerouslySetInnerHTML`.** Worklog/prompt text is rendered as plain text (pre-wrapped). If rich text is ever needed, use a sanitizing renderer and record that in `DECISIONS.md`.
7. **URL state is untrusted input:** validated with zod, bounded sizes, never interpolated into HTML.
8. **Worklog privacy:** before committing evidence, redact personal emails, local filesystem paths, usernames, machine names, and any third-party private data. Don't publish the full MOX assignment text verbatim; paraphrase or quote briefly.
9. `npm audit --omit=dev`: no high/critical vulnerabilities at submission.

**9.4 Hosting fallback.** Some Russian ISPs have intermittently throttled or blocked large Western CDN/hosting ranges. This can't be assumed either way; it must be checked (§8.6). Because the app is a static hash-routed build, it can be served from any static host. Prepare a second deployment (e.g. GitHub Pages or Netlify) and have the build output be host-agnostic (relative asset base). Decide the submitted link after the Russia check.

---

## 10. `AI_WORKLOG.md` format and evidence collection

### 10.1 File structure

`AI_WORKLOG.md` has narrative sections (required by the assignment) **and** machine-readable session blocks.

```markdown
# AI Worklog — FIVE DAYS

## 1. Итог (summary)               — written at the end
## 2. Этапы и время (stages and time) — table: phase, planned h, actual h
## 3. Распределение работы (division of work: me / ChatGPT / Codex / Claude Code)
## 4. Как я формировал контекст (how I built context: SPEC.md, DECISIONS.md, repo as shared memory)
## 5. Ключевые промпты (key prompts) — links to sessions with key: true
## 6. Ошибки AI и мои исправления (AI mistakes and my fixes)
## 7. Как проверял (how I verified: code, UI, user scenarios)
## 8. Что улучшил бы дальше (what I'd improve next)
## 9. Журнал сессий (session log) — chronological session blocks, appended as work happens
```

### 10.2 Session block (parsed)

A fenced code block with the info string `worklog`, containing YAML:

````markdown
```worklog
id: s-2026-12-03-01            # unique, stable
date: 2026-12-03T10:40+03:00   # start, with timezone; a date-only value is allowed when the time wasn't recorded
durationMin: 55                # actual wall time; null if unknown (excluded from totals); if estimated afterwards, set estimated: true
estimated: false
phase: engine                  # concept | spec | setup | content | engine | preview | screens | qa-checks | evidence | polish | testing | release
actor: codex                   # chatgpt | codex | claude-code | me   ("me" = work without AI)
model: "<exact model name as shown by the tool>"   # null if unknown or actor = me
extensions: []                 # MCP servers, plugins, skills, connectors actually used
task: "Implement reducer + normalize per SPEC §3.11"
context: "SPEC.md §3, §5; DECISIONS.md D-004"
prompt: |                      # verbatim; long prompts → docs/prompts/<id>.md and put the path here
  …
promptFile: null
key: true                      # include in "Key prompts"
outcome: "Reducer + 14 tests; normalize missed featuredReview reset"
aiErrors:
  - "normalize did not reset featuredReview when journey executor changed"
myChanges:
  - "Added the missing rule and a property test that would have caught it"
verification: ["unit tests", "Claude Code review"]
tokens: { input: null, output: null, total: null, source: unavailable }  # tool-reported | unavailable
commits: ["a1b2c3d"]
provenance: real
```
````

**Rules:**

- **`actor` is the only "who" field.** There is no `tool` field in worklog blocks. The Workflow screen, the filters and the Receipt headers all read `actor`. (`aiTool` in the scenario is a simulation field and is unrelated.)
- **Required fields:** `id`, `date`, `phase`, `actor`, `task`, `outcome`, `provenance`. Everything else may be omitted or `null`.
- **`TODO` is allowed in any value during development.** `build` warns; `validate:submission` fails.
- **`promptFile`** may point to a file that doesn't exist yet. `build` warns; `validate:submission` fails.
- **Append during or immediately after the session.** Never reconstruct days later from memory without marking `estimated: true`.
- **Never fabricate** prompts, numbers, errors or contributions. Unknown means `null` / `unavailable`.
- **Token numbers only when the tool reports them.** A context-window reading is not total spend; label it as such in `outcome` if used.
- Work done **without AI** is logged with `actor: me`; it is part of the honest time split.
- **Own mistakes** are logged too (in `myChanges` or `aiErrors: []` plus `outcome`).

### 10.3 `DECISIONS.md` (parsed)

Fenced `decision` blocks:

```yaml
id: D-007
date: 2026-12-04
title: "Cut the AI chat feature"
decision: "Not building a runtime AI chat"
reason: "Needs a server and a key, adds cost and risk, and doesn't serve the 3 reasons"
alternatives: ["Server proxy with free-tier LLM"]
feature: chat                  # optional link to scenario FeatureId (used by finale decision diff)
kept: false                    # for feature-linked decisions
evidence: ["s-2026-12-02-02"]  # worklog session ids
```

### 10.4 Build pipeline

- `scripts/build-evidence.ts` runs on `predev` and `prebuild` in **lenient** mode (see §8.4 for what fails and what only warns).
- It extracts all `worklog` and `decision` blocks, parses the YAML and validates with zod. It checks id uniqueness and references (unknown reference = warning).
- It computes aggregates from **actual recorded time** only:
  - hours by phase and by actor;
  - the count of sessions with unknown duration;
  - error counts, actors and models, extensions;
  - token totals where `source: tool-reported`.
- It writes `src/content/generated/evidence.json`.
- Errors and warnings include the file and line number.
- `scripts/validate-submission.ts` re-runs the same parser in **strict** mode, plus the content checks in §8.4.
- **Implemented in P6.** Until then, P0 ships a stub that writes an empty valid `evidence.json` so `dev` and `build` work.

### 10.5 Evidence collection process (owner + agents)

| When | Action |
|---|---|
| Every AI session | Append a `worklog` block. Long prompts → `docs/prompts/`. |
| Every decision that changes scope or architecture | Append a `decision` block. |
| End of each phase | One milestone screenshot (desktop + phone) → `docs/screenshots/<phase>.png`. |
| When an AI output is wrong in a *visible* way | Save a screenshot immediately → `public/evidence/`. This is the candidate pool for `FEATURED_CASE`. |
| Each day end | Update §2 of the worklog (actual hours per phase). |
| Phase 6 | Choose the real featured case; fill `MY_WEEK` from `DECISIONS.md`; link `evidenceId`s; flip `provenance` from `model` to `real` only where evidence exists. |

---

## 11. Visual design system

**Direction:** «Производственный журнал» (production log). An editorial studio document, not a game HUD and not a SaaS dashboard. Paper, ink, rules, timecodes, stamps. One focal interaction per screen.

### 11.1 Tokens (`styles/tokens.css`)

| Token | Value | Use |
|---|---|---|
| `--paper` | `#F3F0E8` | page background |
| `--paper-2` | `#EAE6DB` | cards, sheet |
| `--ink` | `#141414` | primary text |
| `--ink-2` | `#4A4943` | secondary text (verify ≥ 4.5:1 on both papers) |
| `--rule` | `#D3CEC1` | hairlines, grid |
| `--signal` | `#FF4F00` | AI/risk accents, large text and graphics only |
| `--signal-ink` | darkened signal that passes 4.5:1 on `--paper` | small signal-coloured text |
| `--ok` | `#1F7A4D` | verified / РЕАЛЬНО dot |
| `--focus` | `#141414` with 2 px offset ring + `--signal` outer | focus-visible |
| `--evening` | `#E4DCCB` | background mix target at `--progress: 1` |

All contrast pairs MUST be verified with a tool and noted in `DECISIONS.md`.

### 11.2 Typography

- **Sans (display + body):** Onest Variable (confirmed, D-019). Display 700–800, tight tracking (−0.02em). Body 400/500.
- **Mono:** JetBrains Mono (confirmed, D-019), for timecodes, hours, badges, code, data.
- Load only the Cyrillic and Latin subsets and the weights actually used.
- **Scale (fluid `clamp`):**

  | Name | Size | Line height |
  |---|---|---|
  | display | 40 → 88 px | 1.0 |
  | h1 | 32 → 56 px | 1.05 |
  | h2 | 24 → 32 px | |
  | body | 17 → 18 px | 1.5 |
  | small | 14 px | |
  | mono-label | 12 px uppercase, +0.06em | |

- Russian typography: «ёлочки» quotes, non-breaking spaces after short prepositions and before units (`30 ч`), proper dashes (—). Use a tiny typograph helper for content strings.

### 11.3 Layout and components

- 4 px spacing base; 12-column grid on desktop with visible hairline rules in some sections.
- Radius 2 px. No drop shadows; depth comes from rules and paper tones.
- **Day slate:** a full-width hairline + large `ДЕНЬ 3` + mono `/ 5` + a mono timeline of 5 ticks.
- **Receipt:** paper-2 card, mono header line (`СЕССИЯ s-… · CODEX · 55 МИН`, i.e. session · tool · minutes), body text, footer with the `РЕАЛЬНО` stamp and a commit link.
- **Provenance badges:** `РЕАЛЬНО` = ink fill, paper text, green dot. `МОДЕЛЬ` = transparent, 1 px dashed ink border.
- **Buttons:**
  - primary = ink fill, paper text, 48 px high;
  - secondary = ink outline;
  - destructive-ish (Skip review, Accept risk) = text button with underline, never red.
- Icons: a minimal set (≤ 12), simple 1.5 px strokes, hand-made or from one consistent open-licence set. No emoji in the UI.

### 11.4 Motion

| Kind | Duration |
|---|---|
| Micro | 160 ms |
| Standard | 240 ms |
| Day slate | 600 ms |
| Release | 700 ms |

- Easing: `cubic-bezier(.2,.7,.1,1)`.
- With `prefers-reduced-motion: reduce`: no transforms or parallax; opacity fades ≤ 200 ms; preview changes are instant.

### 11.5 Anti-patterns (reject in review)

- Gradients, glassmorphism, neon, "hacker" terminals, emoji, stock illustrations, dashboard sidebars, charts other than the one hours comparison, confetti, any "score".

---

## 12. Implementation phases

Each phase ends with a PR (or a clearly delimited commit series), a Claude Code review, owner verification, and worklog entries. **Hours here are planned implementation hours** (§0.1). Progress against them is measured with **actual recorded time** from the worklog. The concept/spec work done before P0 is logged in the worklog but is not part of this 30 h plan.

| # | Phase | Planned h | Cumulative h | Lead | Completion criteria |
|---|---|---|---|---|---|
| P0 | Foundation | 2 | 2 | Codex | Vite+React+TS strict, ESLint/Prettier, Vitest, Playwright (core config), core CI job + non-blocking submission job, `vercel.json`, tokens + fonts, app shell with top bar and menu, hash router with all routes as styled placeholder screens, evidence stub, `links.ts` placeholders, `validate:submission` skeleton, README skeleton. `npm run build` passes. Owner connects the repo to Vercel and opens the preview URL on a real phone. |
| P1 | Content and engine | 4 | 6 | Codex (owner drafts copy with ChatGPT) | `types.ts`, zod schemas, scenario data (§5.2), reducer, normalize, selectors, URL codec, presets (MY_WEEK placeholder); core-tier unit and balance tests green. No UI beyond debug JSON. |
| P2 | Preview | 5 | 11 | Codex | `Preview` with all stages, blocks, 5 layers, all defects with `data-source` attributes, container queries, device frame + scaling, inert + text summary; a dev-only `#/dev/preview` playground (excluded from production builds). |
| P3 | Shell + Days 1–2 | 4 | 15 | Codex | DaySlate, HoursMeter, PreviewDock (desktop), PreviewSheet (mobile), Intro, Day 1, Day 2 with gates and inline reasons; URL sync; works at 320 px. |
| P4 | Days 3–5 + QA | 5 | 20 | Codex; Claude reviews QA logic | Review cards, Flaw Hunt (placeholder case, all three kinds supported), Day 4 layers, `runPreflight` + DOM checks + rule checks + reconciliation, fixes/accept without double charge, release confirm; core check tests + single-preset consistency e2e green. |
| P5 | Release + finale | 3 | 23 | Codex | Release transition (+ reduced-motion variant), Finale sections 1–5 with templated personalization, skip path, copy-link; core journey e2e green. |
| P6 | Evidence + Workflow + Стек | 3 | 26 | Codex builds; owner provides real content | Full `build-evidence.ts` (lenient) + `validate-submission.ts` (strict), Workflow screen with all 10 anchors, Стек screen, real FEATURED_CASE (§5.3 ladder) and MY_WEEK filled, provenance flipped only where evidence exists. |
| P7 | Polish, QA, submission | 4 | 30 | Owner; Claude independent review | Copy pass, typography, motion tuning, extended tests as time allows, Lighthouse, §8.6 manual checklist including the Russia access check, final worklog summary sections, README final, links filled, `validate:submission` green. |

**Checkpoints (cumulative actual recorded time):**

- **Hour 6 (end of P1):** the engine is complete and tested. If not → apply cut level 1 now.
- **Hour 15 (end of P3):** Intro and Days 1–2 are playable with a working preview. If not → apply cut level 1 and plan level 2.
- **Hour 20 (end of P4):** the full journey is playable end-to-end, even if rough. If not → cut level 2.
- **Hour 26 (end of P6):** feature freeze. Only fixes, copy, QA and the worklog after this. If P6 is unfinished → cut level 3.
- **Target submission:** at least half a day before the deadline.

**Working rules for agents:**

- One writer per file area at a time. Codex implements; Claude Code reviews diffs and does not edit the same files concurrently.
- Every PR description lists: SPEC sections implemented, deviations (with `DECISIONS.md` ids), tests added, screenshots (desktop + 375 px).
- No new dependency, route, or content field without a `DECISIONS.md` entry.
- Commit messages: imperative, scoped (`engine: add normalize rules for executor changes`). Small commits; no single giant commit.

---

## 13. Scope reduction ladder

Apply in order. Never skip to a later level when an earlier one suffices.

**Never cut** (mandatory under any circumstances):

- public deploy;
- full journey to finale;
- mobile behaviour;
- AI Workflow + Стек screens;
- `AI_WORKLOG.md`;
- real evidence integrity and provenance labels;
- DOM pre-flight (at least `overflow`, `contrast`, `altText`);
- the core test tier;
- the real finale comparison and result sharing;
- no secrets.

**Level 1 — behind by ≤ 2 h:**

- Drop all §14 optional enhancements.
- Postpone the entire extended test tier.
- Drop the evening tint.
- Reduce optional features from 6 to 4 (cut `sound`, `onboarding`), then re-run the balance tests.

**Level 2 — hour 20 and the journey isn't playable end-to-end:**

- Merge Day 4 into Day 5: one screen with layers on top and pre-flight below.
- Flaw Hunt → a single "reveal" interaction: tap «Проверить» (Check) → the correct hotspot is highlighted with explanation; skip remains.
- DOM checks → `overflow`, `contrast`, `altText` only (others become rule checks, labelled `ПРАВИЛО МОДЕЛИ`).
- Release transition → crossfade.

**Level 3 — hour 26 and P6 isn't finished:**

- Finale decision diff limited to 4 rows.
- The hours chart becomes two plain text lines (still separating model hours from recorded time).
- Workflow timeline without filters (sections and anchors stay).
- Featured case falls back down the §5.3 ladder if the preferred kind isn't ready.

---

## 14. Optional enhancements (MAY, only after hour 26 checks pass, never at the expense of §1.1)

1. **Animated "Watch my week":** autoplay through Days 1–5 with the MY_WEEK choices (pause/skip controls) instead of jumping straight to Release.
2. English UI toggle (copy in `copy.en.ts`; same keys).
3. Swipe-to-expand on the mobile sheet.
4. A View Transitions API enhancement for day changes (progressive, feature-detected).
5. A print stylesheet for the finale ("one-page summary").
6. A keyboard shortcut `?` overlay.

Explicitly excluded even as optional (owner decision): runtime LLM, database, analytics, server endpoints, visitor statistics.

---

## 15. Open items for the owner

- [ ] **GitHub repository and deployment URLs:** they stay `null` placeholders in `src/content/links.ts` and `README.md` until the repository and deployment actually exist. Fill them as soon as they do. `validate:submission` enforces this.
- [ ] Final Russian copy for Intro, day titles and reason cards (drafts above), during P1–P5.
- [x] Fonts: Onest Variable + JetBrains Mono (D-019).
- [x] `SELF_REASONABLE = ['stack', 'share']`, conditional on the balance tests passing (D-020).
