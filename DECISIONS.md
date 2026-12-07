# Decisions — FIVE DAYS

Decision records. The fenced `decision` blocks are parsed at build time (SPEC §10.3). Append new decisions; never rewrite old ones. To reverse a decision, add a new one that supersedes it.

```decision
id: D-001
date: 2026-12-02
title: "Concept: FIVE DAYS (Ship It in 5 Days + Self-Assembling Site)"
decision: "An interactive production week with a self-assembling preview, compared at the end with the real week"
reason: "The required AI Workflow becomes the core of the experience; every mechanic maps to a reason to hire"
alternatives: ["Studio Night Shift (narrative)", "Rewind (playable git history)", "Brief → Prototype (live LLM tool)"]
evidence: ["s-2026-12-02-01", "s-2026-12-02-02"]
```

```decision
id: D-002
date: 2026-12-02
title: "Preview is a mini version of the final application"
decision: "The self-assembling preview renders a miniature of FIVE DAYS itself, not a fictional client site"
reason: "Real AI mistakes from building this app can appear directly in the preview"
alternatives: ["Fictional client landing page"]
evidence: ["s-2026-12-02-02"]
```

```decision
id: D-003
date: 2026-12-02
title: "No scores or performance percentages"
decision: "Nothing in the UI rates the visitor; the preview itself is the outcome"
reason: "Avoids quiz/game feel and moralizing"
alternatives: []
evidence: ["s-2026-12-02-02"]
```

```decision
id: D-004
date: 2026-12-02
title: "Deterministic simulation"
decision: "No randomness; each AI-built task has one known failure mode"
reason: "Fair, explainable, testable; consequences can be traced to real evidence"
alternatives: ["Random events"]
evidence: ["s-2026-12-02-02"]
```

```decision
id: D-005
date: 2026-12-02
title: "Real vs simulated are always labelled"
decision: "РЕАЛЬНО / МОДЕЛЬ badges; build fails if 'real' content lacks evidence"
reason: "The worklog and the app must not fabricate anything"
alternatives: []
evidence: ["s-2026-12-02-02"]
```

```decision
id: D-006
date: 2026-12-02
title: "No runtime LLM, database, analytics or backend"
decision: "Static SPA only"
reason: "Nothing in the concept needs them; avoids cost, secrets, rate limits and regional API issues"
alternatives: ["Serverless LLM proxy", "Anonymous aggregate counter on Upstash"]
evidence: ["s-2026-12-02-01", "s-2026-12-02-02"]
```

```decision
id: D-007
date: 2026-12-02
title: "Stack: Vite + React + TypeScript"
decision: "Vite, React, TS strict, CSS Modules, motion, zod, Vitest, Playwright"
reason: "Familiar to the developer, fast, sufficient for a static SPA; no SSR needed"
alternatives: ["Next.js static export"]
evidence: ["s-2026-12-02-03"]
```

```decision
id: D-008
date: 2026-12-02
title: "Roles of AI tools"
decision: "Codex = primary implementer; Claude Code = architect and independent reviewer; ChatGPT = strategy and Russian copy; owner = final decisions and verification"
reason: "One writer per file area; review by a different model than the author"
alternatives: []
evidence: ["s-2026-12-02-03"]
```

```decision
id: D-009
date: 2026-12-02
title: "Russian as primary language; editorial production-journal aesthetic"
decision: "RU-only UI for MVP; paper/ink/single signal colour; Onest + JetBrains Mono (to confirm)"
reason: "Audience is Russian-speaking; a studio expects taste over effects"
alternatives: ["EN toggle (optional enhancement)"]
evidence: ["s-2026-12-02-02", "s-2026-12-02-03"]
```

```decision
id: D-010
date: 2026-12-02
title: "Hash routing"
decision: "Hand-rolled hash router; run state in the hash query"
reason: "Works on any static host without rewrite rules, which keeps a fallback host trivial"
alternatives: ["React Router with history API"]
evidence: ["s-2026-12-02-03"]
```

<!-- D-011..D-020: corrections from the independent ChatGPT review of SPEC v1.0 (session s-2026-12-02-04),
     approved by the owner, applied to the documents by Claude Code (session s-2026-12-02-05). -->

```decision
id: D-011
date: 2026-12-02
title: "Separate development builds from submission validation"
decision: "`npm run build` is lenient (placeholders and TODOs only warn); `npm run validate:submission` is the strict final gate"
reason: "Phase 0 must deploy before FEATURED_CASE, MY_WEEK and links exist"
alternatives: ["Strict guards inside the production build (SPEC v1.0)"]
evidence: ["s-2026-12-02-04", "s-2026-12-02-05"]
```

```decision
id: D-012
date: 2026-12-02
title: "Three kinds of hours; cumulative checkpoints"
decision: "Simulated hours, planned implementation hours and actual recorded time are named separately; checkpoints at cumulative hours 6, 15, 20 and 26"
reason: "v1.0 checkpoints didn't match the phase table, and the finale must compare real recorded time, not plans"
alternatives: []
evidence: ["s-2026-12-02-04", "s-2026-12-02-05"]
```

```decision
id: D-013
date: 2026-12-02
title: "Core vs extended test tiers"
decision: "Core tier is mandatory and in CI from P0; fast-check, WebKit, axe on every screen, gitleaks history scan and Lighthouse thresholds are extended and scope-controlled"
reason: "Prioritise MOX's mandatory requirements, the core journey and visual quality over test infrastructure"
alternatives: ["Full test suite as a MUST (SPEC v1.0)"]
evidence: ["s-2026-12-02-04", "s-2026-12-02-05"]
```

```decision
id: D-014
date: 2026-12-02
title: "Honest fallback ladder for the featured case"
decision: "kind = visual → code → reviewLog, using the first option that real evidence supports; never stage or reconstruct a mistake"
reason: "A visually demonstrable AI mistake may simply not happen"
alternatives: []
evidence: ["s-2026-12-02-04", "s-2026-12-02-05"]
```

```decision
id: D-015
date: 2026-12-02
title: "Missing-layer fixes are charged once"
decision: "Fixing a missing-layer finding enables the layer (charged in the layers term); `fixedDefects` holds only defect fixes"
reason: "v1.0 could charge both the layer hours and the finding's fix hours"
alternatives: []
evidence: ["s-2026-12-02-04", "s-2026-12-02-05"]
```

```decision
id: D-016
date: 2026-12-02
title: "comparison and share are mandatory; the simulation never gates the real app"
decision: "Both become mandatory scenario features; optional features exist only in the simulation and preview"
reason: "Cutting them in the simulation must not imply the real finale comparison or sharing is missing"
alternatives: ["Keep them optional, with a disclaimer"]
evidence: ["s-2026-12-02-04", "s-2026-12-02-05"]
```

```decision
id: D-017
date: 2026-12-02
title: "Worklog schema: a single `actor` field; lenient in development"
decision: "`actor` (me | chatgpt | codex | claude-code) is the only 'who' field; TODOs, missing prompt files and optional fields only warn until validate:submission"
reason: "v1.0 mixed `actor` and `tool`; incomplete entries must not block early development"
alternatives: []
evidence: ["s-2026-12-02-04", "s-2026-12-02-05"]
```

```decision
id: D-018
date: 2026-12-02
title: "External URLs stay placeholders until they exist"
decision: "GitHub, worklog and site URLs are null in src/content/links.ts; menu items are hidden while null; validate:submission requires them"
reason: "Avoid invented or dead links"
alternatives: []
evidence: ["s-2026-12-02-04", "s-2026-12-02-05"]
```

```decision
id: D-019
date: 2026-12-02
title: "Fonts confirmed"
decision: "Onest Variable for display and body; JetBrains Mono for data; self-hosted via Fontsource, Cyrillic + Latin subsets"
reason: "Full Cyrillic support, free licences, fits the production-journal direction"
alternatives: []
evidence: ["s-2026-12-02-04"]
```

```decision
id: D-020
date: 2026-12-02
title: "SELF_REASONABLE = stack, share"
decision: "Kept, conditional on the balance tests (B1–B6) passing in P1"
reason: "These two make 'always use AI' not trivially optimal"
alternatives: []
evidence: ["s-2026-12-02-04"]
```

```decision
id: D-021
date: 2026-12-02
title: "Colour contrast values"
decision: "Use --signal-ink #AD3300. WCAG sRGB relative-luminance calculations (Node, rounded to 3 decimals): signal-ink/paper 5.673:1, signal-ink/paper-2 5.181:1, signal-ink/evening 4.737:1; ink-2/paper 7.930:1, ink-2/paper-2 7.242:1, ink-2/evening 6.622:1; ink/paper 16.177:1, ink/paper-2 14.773:1, ink/evening 13.508:1. Reversed pairs have the same ratio. Signal/paper is 2.895:1, so bright signal is decorative only in P0 (also insufficient for meaningful large text at 3:1). Rule/paper is 1.379:1, for decorative hairlines only. Ok/paper is 4.669:1; ok/paper-2 is 4.264:1, so green must not be used for small text there. Neither green nor the evening tint is used by the P0 shell. The focus treatment uses ink with a decorative orange outer ring."
reason: "Preserve the specified paper/ink palette while meeting 4.5:1 for all small text, including the future evening background"
alternatives: ["Use bright signal for small text (fails)"]
evidence: ["s-2026-12-02-06"]
```

```decision
id: D-022
date: 2026-12-02
title: "P0 dependency support and Node pin"
decision: "Add react-dom (React browser renderer) and the development-only @types/react, @types/react-dom and @types/node declarations alongside the P0 package list. Use Vite 8.4.1 (npm latest stable when installed), React 19.3.1 and the installed Node 24.14.0 LTS; pin Node exactly in .nvmrc and engines. Use Vite's native JSX transform without adding a React plugin. Only Onest Latin/Cyrillic variable files and JetBrains Mono Latin/Cyrillic weight 400 are imported."
reason: "The requested React/TypeScript browser app needs its renderer and type declarations; no further runtime library is needed. Node 24 is a supported LTS line and the local version is reproducible in CI."
alternatives: ["Add a React Vite plugin", "Add runtime libraries from later phases"]
evidence: ["s-2026-12-02-06"]
```

```decision
id: D-023
date: 2026-12-02
title: "Strict P0 CSP and preview verification"
decision: "Use style-src 'self' without unsafe-inline because P0 has no motion library or inline styles. Keep every other security header from SPEC section 9. Vite preview reads and applies the same headers from vercel.json so the built-app browser checks exercise the deployment CSP. Native dialog provides modal focus containment; body scroll locking uses CSSOM, which does not require allowing inline style attributes."
reason: "SPEC makes unsafe-inline conditional on a demonstrated need; P0 has none. Vite preview does not apply Vercel configuration automatically."
alternatives: ["Retain unnecessary unsafe-inline", "Test preview without deployment headers"]
evidence: ["s-2026-12-02-06"]
```

```decision
id: D-024
date: 2026-12-02
title: "Initialize the supplied document-only workspace"
decision: "The supplied directory had no .git repository. Initialize main with the four approved input documents, then create p0-foundation for scoped implementation commits. No remote URL was supplied and the available GitHub CLI authentication is invalid, so prepare a local PR description and report remote PR creation as unresolved rather than invent a repository. SPEC.md and AI_WORKLOG.md remain unchanged."
reason: "Create the requested reviewable branch without assuming a GitHub destination or creating an unsolicited repository"
alternatives: ["Invent a GitHub repository URL"]
evidence: ["s-2026-12-02-06"]
```

```decision
id: D-025
date: 2026-12-02
title: "Opaque P0 query and journey navigation"
decision: "Represent query as the raw substring after the first question mark; preserve the entire substring through navigation, including unknown and repeated parameters, percent escapes and plus signs. No run decoding or guards are implemented. The menu's journey link remembers the most recently viewed journey route in this tab, defaulting to Intro when opened directly on Workflow or Stack. One Day component serves the day route with its numeric parameter."
reason: "This is the smallest router that preserves opaque input exactly and supports returning from informational screens without introducing P1 state"
alternatives: ["Decode query parameters in P0", "Persist journey state beyond the URL"]
evidence: ["s-2026-12-02-06"]
```

```decision
id: D-026
date: 2026-12-02
title: "Fontsource subset adapter"
decision: "The installed Onest Variable 5.3.1 package contains only all-subset index.css/wght.css wrappers, not the assumed latin.css or latin-wght.css subset wrappers. Import local font-faces.css from fonts.ts, referencing only the package's Latin/Cyrillic WOFF2 files with their unicode ranges. Define Onest's used 400–800 variable range and JetBrains Mono 400, with font-display swap."
reason: "The first build exposed the unsupported wrapper paths. Referencing the package's actual font assets preserves self-hosting and avoids bundling unrelated subsets."
alternatives: ["Import every subset from the package root", "Download fonts from a CDN"]
evidence: ["s-2026-12-02-06"]
```

```decision
id: D-027
date: 2026-12-02
title: "Correct GitHub authentication diagnosis"
decision: "Supersedes only the authentication diagnosis in D-024: gh auth status reports a valid authenticated account when run with approved network access. The sandbox-only check misleadingly reported an invalid token. There is still no configured remote; a repository URL is needed to push the branch and open its PR."
reason: "Report verified external state rather than treating a restricted-network check as definitive"
alternatives: []
evidence: ["s-2026-12-02-06"]
```

```decision
id: D-028
date: 2026-12-02
title: "Repository status update (supersedes the repository-status parts of D-024 and D-027)"
decision: "The remote origin is the GitHub repository Shakhobiddin11/five-days. Phase 0 is delivered on branch p0-foundation through PR #1 into main; commits were recreated with the GitHub no-reply address before the first push (same trees, messages and timestamps). The repository is currently private."
reason: "D-024 stated that no remote existed and D-027 that a repository URL was still needed; both are no longer true. Recording verified state keeps the decision log accurate."
alternatives: []
evidence: ["s-2026-12-02-06", "s-2026-12-02-07", "s-2026-12-02-08"]
```

```decision
id: D-029
date: 2026-12-02
title: "Use the confirmed Phase 0 deployment and repository links"
decision: "Record the owner's Phase 0 production deployment at five-days-rho.vercel.app and the exact Samsung Android visual check. Publish the confirmed site, repository, and worklog URLs in the project's link catalogue. GitHub access still follows repository permissions."
reason: "SPEC section 15 calls for replacing the placeholders when the URLs exist. The owner's check covers only the screens and visual observations reported."
alternatives: []
evidence: ["s-2026-12-02-11"]
```

```decision
id: D-030
date: 2026-12-02
title: "Keep the engine-driven playground development only through Phase 2"
decision: "Run the React reducer, Zod 4 validation and v1 hash persistence in the development playground. Keep compact, sorted ID indexes stable within the v1 envelope. Edits replace the current URL entry, while stage changes push entries. The production shell retains its Phase 0 routes and opaque hash-query behavior."
reason: "This exercises state changes, restoration, and both logical device frames under the Phase 1 and Phase 2 milestones. Phase 3 owns wiring the production journey, guards, preview dock and sheet. Vite excludes the playground and its chunks from production."
alternatives: ["Wire the new engine into Phase 0 placeholder routes before Phase 3"]
evidence: ["s-2026-12-02-12", "s-2026-12-02-13"]
```

```decision
id: D-031
date: 2026-12-02
title: "Separate model fixtures from real featured-case evidence"
decision: "Use a neutral code-kind FEATURED_CASE placeholder to exercise the journey review gate and tap-target simulation. Keep MY_WEEK_FINAL false and use a feasible clean-model preset for development. Treat all catalogue failure modes and preview defects as modeled."
reason: "Phase 1 needs a testable review path and a feasible preset. Selecting a real featured case and recording actual owner choices require the later evidence phases."
alternatives: ["Present a simulated failure as a real AI incident"]
evidence: ["s-2026-12-02-12", "s-2026-12-02-13"]
```

```decision
id: D-032
date: 2026-12-02
title: "Invalidate a completed release on an edited plan"
decision: "Reset preflight and lock the finale after meaningful plan changes. Preserve any earlier failing gate and valid accepted findings. An unchanged checked plan can be restored by URL, with engine order normalized independently of the frozen v1 format."
reason: "Require an explicit fresh release from Day 5 without an additional release gate or incompatible URL."
alternatives: []
evidence: ["s-2026-12-02-14","s-2026-12-02-15"]
```

```decision
id: D-033
date: 2026-12-02
title: "Require separate evidence for each preview defect"
decision: "Use independent core and mobile overflow boxes in sibling subtrees and attribute each DOM result by check and source. Map layer:mobile to missingLayer:mobile. The joint preview contract and archived 288-state Chromium sweep provide the evidence."
reason: "One overflow result cannot establish an unrelated predicted finding."
alternatives: []
evidence: ["s-2026-12-02-15","s-2026-12-02-16","s-2026-12-02-17","s-2026-12-02-18"]
```

```decision
id: D-034
date: 2026-12-02
title: "Keep the evidence parser core independently testable"
decision: "Keep the pure extraction and validation core in src/evidence with file access injected. Build-time YAML loading, Zod schemas and CLI integration belong to P6. Count only known durations and tool-reported token totals."
reason: "The merged core works independently of filesystem reads and preserves the unavailable values in the source records."
alternatives: []
evidence: ["s-2026-12-02-16","s-2026-12-02-19"]
```

```decision
id: D-035
date: 2026-12-02
title: "Use the Phase 1 run codec for production navigation"
decision: "Supersede the Phase 2 production-shell boundary in D-030. Restore valid run snapshots from the hash, apply guards from the unlocked step, and preserve opaque query fields. Edits replace history while step changes create entries. The mobile preview sheet uses a same-URL history entry for browser Back. Configure Zod before constructing object schemas so URL validation runs under the existing script policy."
reason: "Reload and browser navigation need to reproduce the same decisions and retain Phase 0 menu links and unrelated hash fields."
alternatives: []
evidence: ["s-2026-12-02-12", "s-2026-12-02-20"]
```

```decision
id: D-036
date: 2026-12-02
title: "Integrate actual preflight measurements before the release recap"
decision: "Render unscaled, offscreen assembled phone and desktop instances and apply the agreed checks to each preview root. Reconcile DOM violations by individual check and source and keep model rules distinct. Day 5 can remeasure after fixes and explicitly release with known risks. The full finale and real evidence remain later milestones."
reason: "The complete journey is playable by the Phase 4 checkpoint, and every measured label corresponds to a real DOM result."
alternatives: []
evidence: ["s-2026-12-02-18", "s-2026-12-02-21"]
```

```decision
id: D-037
date: 2026-12-02
title: "Feature the real P0 Back-navigation bug"
decision: "Use the verbatim Release.tsx excerpt at 0055f5f. Codex authored the flow, Claude Code independently caught the Back loop, and 19b53ce replaced the transient history entry. Cite the real code and correction in the receipt. Keep the 18 × 18 px tap target as a separately labeled model of navigation operability."
reason: "The original source, review and four Chromium regressions provide direct evidence. No contemporaneous screenshot of the defect is tracked."
alternatives: ["Use a genuine contemporaneous visual case if one is later available"]
evidence: ["s-2026-12-02-06","s-2026-12-02-07","s-2026-12-02-08","s-2026-12-02-09"]
```

```decision
id: D-038
date: 2026-12-02
title: "Runtime AI chat stays outside the real release"
decision: "Runtime AI chat stays outside the real release."
reason: "D-006 chooses a static app without a runtime LLM, server, or key. The chat block remains in the simulation under D-016."
alternatives: []
feature: chat
kept: false
evidence: ["s-2026-12-02-01","s-2026-12-02-02","s-2026-12-02-05"]
```

```decision
id: D-039
date: 2026-12-02
title: "The 3D scene stays outside the real release"
decision: "The 3D scene stays outside the real release."
reason: "D-016 places optional features in the simulation and preview. The 3D scene is one of those optional features."
alternatives: []
feature: scene3d
kept: false
evidence: ["s-2026-12-02-05"]
```

```decision
id: D-040
date: 2026-12-02
title: "The dark theme stays outside the real release"
decision: "The dark theme stays outside the real release."
reason: "D-016 places optional features in the simulation and preview. The dark theme toggle belongs to that modeled scope."
alternatives: []
feature: darkTheme
kept: false
evidence: ["s-2026-12-02-05"]
```

```decision
id: D-041
date: 2026-12-02
title: "English stays outside the real release"
decision: "English stays outside the real release."
reason: "D-009 establishes Russian-only MVP scope. The English toggle is modeled under D-016."
alternatives: []
feature: english
kept: false
evidence: ["s-2026-12-02-02","s-2026-12-02-03","s-2026-12-02-05"]
```

```decision
id: D-042
date: 2026-12-02
title: "Sound stays outside the real release"
decision: "Sound stays outside the real release."
reason: "D-016 places optional features in the simulation and preview. The simulated audio layer is outside the production scope."
alternatives: []
feature: sound
kept: false
evidence: ["s-2026-12-02-05"]
```

```decision
id: D-043
date: 2026-12-02
title: "Additional onboarding stays outside the real release"
decision: "Additional onboarding stays outside the real release."
reason: "D-016 places optional features in the simulation and preview. The real Intro is part of the core journey. The extra onboarding block is optional."
alternatives: []
feature: onboarding
kept: false
evidence: ["s-2026-12-02-05"]
```

```decision
id: D-044
date: 2026-12-02
title: "Prepare the evidence-backed MY_WEEK draft"
decision: "Keep the six mandatory features. The draft represents their code as AI-assisted and the documented independent review and verification as completed model review. Include the five implemented quality layers and preflight. Keep MY_WEEK_FINAL false pending owner confirmation of the model projection and PR #6 verification."
reason: "The model produces 25.5 h from its own costs. The worklog separately records the owner's deployment, Samsung inspection and approvals. No recorded durations, speculative personal fixes or accepted risks are added."
alternatives: ["Map the mixed core row to self if the owner chooses deployment as its representative contribution"]
evidence: ["s-2026-12-02-06","s-2026-12-02-11","s-2026-12-02-20","s-2026-12-02-21","s-2026-12-02-50"]
```

```decision
id: D-045
date: 2026-12-02
title: "Finalize the owner-approved MY_WEEK projection"
decision: "Supersedes the provisional status in D-044. Represent core and the other five mandatory features as AI-assisted implementation. Represent documented independent review and verification as modeled review. The owner approved the 25.5 model hours, with 8 for build, 3.5 for review and 14 for quality."
reason: "The worklog credits the owner's deployment, Samsung visual inspection and approvals separately. Actual durations and tool token totals remain unavailable."
alternatives: []
evidence: ["s-2026-12-02-11","s-2026-12-02-57"]
```

```decision
id: D-046
date: 2026-12-02
title: "Share published evidence and pin generated sources"
decision: "Workflow, the featured receipt and Finale consume one build-time JSON loader. Workflow and Finale use the same actual-only time aggregate. Generated GitHub evidence links use the build commit when available."
reason: "The preview can show the evidence it was built from, including review-branch records. Unknown duration and token values stay unavailable."
alternatives: []
evidence: ["s-2026-12-02-54","s-2026-12-02-56","s-2026-12-02-58"]
```

```decision
id: D-047
date: 2026-12-02
title: "Require strict validation on the acceptance candidate"
decision: "Make the CI submission job blocking on the acceptance branch after evidence is finalized. Preserve a validation summary on failure and use the manual checklist for remaining human checks."
reason: "Build and CI verification provide the acceptance candidate. Real devices, production access, Lighthouse and reviewer timings are recorded after observation."
alternatives: []
evidence: ["s-2026-12-02-57","s-2026-12-02-58"]
```

```decision
id: D-048
date: 2026-12-02
title: "Развести прохождение и разбор проекта"
decision: "Вход объясняет задание MOX, роль разработчика и 30 модельных часов. Сокращённый путь напрямую открывает разбор по утверждённому MY_WEEK. Три причины для найма и контакты идут перед подробностями релиза."
reason: "В предыдущем финале на мобильном размере причины появлялись после нескольких экранов макета и сравнения. Полное прохождение сохраняет выпуск, сравнение, копирование ссылки и возможность повторить сценарий."
alternatives: ["Оставить одинаковый переход и порядок разделов для обоих путей"]
evidence: ["s-2026-12-02-59", "s-2026-12-02-60"]
```

```decision
id: D-049
date: 2026-12-02
title: "Выделить макет и объяснить происхождение результатов"
decision: "Макет остаётся на интерактивных этапах, с увеличенным режимом на настольном экране. Workflow и «Стек» получают отдельный полноширинный режим. День 5 разделяет измерения браузером на макете и правила модели, в том числе для успешных проверок."
reason: "Макет мешал читать справочные страницы. Одинаковые подписи успешных проверок могли выглядеть как проверка самого развёрнутого сайта. Логика движка и разметка измерительных экземпляров остаются теми же."
alternatives: ["Скрыть мокап только на узких экранах", "Оставить происхождение только на замечаниях"]
evidence: ["s-2026-12-02-59", "s-2026-12-02-60"]
```

```decision
id: D-050
date: 2026-12-02
title: "Разделить общую ссылку и ссылку на прохождение"
decision: "Ссылка из разбора проекта ведёт к каноническому финалу с утверждённой моделью недели. Ссылка из симуляции по-прежнему кодирует личный план. Подписи объясняют, чем именно делится посетитель."
reason: "В режиме разбора посетитель ещё не принимал решений. Копирование предустановленной модели как своего прохождения создавало неверное впечатление."
alternatives: ["Оставить одинаковый текст и формат для обоих вариантов"]
evidence: ["s-2026-12-02-59", "s-2026-12-02-61"]
```

```decision
id: D-051
date: 2026-12-02
title: "Показывать русский оригинал записи и отдельно отмечать роль автора"
decision: "Русские заголовки берутся из оригинальных записей. Для английских заголовков проверяется наличие русского представления. В новых материалах о ChatGPT дословные цитаты отделены от пересказа, а наблюдения, решения и проверки владельца имеют отдельное авторство."
reason: "Первый тест требовал дублировать заголовок, если исходная запись уже была на русском. Явное происхождение материала сохраняет авторство и позволяет добавлять русские записи без ручного дублирования."
alternatives: ["Дублировать все заголовки в таблице переводов"]
evidence: ["s-2026-12-02-60", "s-2026-12-02-62", "s-2026-12-02-63", "s-2026-12-02-64", "s-2026-12-02-65", "s-2026-12-02-66"]
```

```decision
id: D-052
date: 2026-12-02
title: "Сравнить две модельные недели и показать записанное время отдельно"
decision: "Две шкалы используют одинаковые категории и единицы. Вторая показывает утверждённую модель владельца: 25,5 часа по D-045. Фактическое время вынесено в отдельную строку с числом сессий без записанной длительности."
reason: "Владелец утвердил модель недели. Журнал не содержит достаточно записанных длительностей, чтобы по нему показать сопоставимую шкалу реальной недели."
alternatives: ["Оставить рядом одну модельную шкалу и шкалу фактических длительностей"]
evidence: ["s-2026-12-02-67", "s-2026-12-02-68"]
```

```decision
id: D-053
date: 2026-12-02
title: "Показывать результаты измерений только из выполненной проверки"
decision: "Финал использует измерения из текущей проверки Дня 5, пока они доступны для того же выпуска. Сохранённая ссылка восстанавливает план и состояние проверки. За новым измерением можно вернуться в День 5."
reason: "В финале можно объяснить исход выпуска, сохранив происхождение каждого результата и совместимость ссылок."
alternatives: ["Восстанавливать браузерные результаты по предсказаниям симуляции"]
evidence: ["s-2026-12-02-68"]
```

```decision
id: D-054
date: 2026-12-03
title: "Построить пять глав вокруг меняющегося макета"
decision: "Взять «Гранки» Claude Code за основу P7.3 и применить обратимые действия и видимые изменения из прототипа Codex. Показывать посетителю ситуацию, первое действие и его результат до технических подробностей."
reason: "Владелец прошёл оба прототипа и выбрал структуру Claude Code в сочетании с понятной связью между действием, макетом и бюджетом у Codex."
alternatives: ["Оставить прежнюю последовательность экранов и добавить пояснения к формам"]
evidence: ["s-2026-12-03-70", "s-2026-12-03-71", "s-2026-12-03-72"]
```

```decision
id: D-055
date: 2026-12-03
title: "Показывать итог сразу после выпуска"
decision: "После подтверждения открыть финал одной записью истории и показать отметку выпуска рядом с итогом. Переход по старой ссылке на выпуск заменяется в истории ссылкой на тот же финал."
reason: "Замеры кадров подтвердили, что полноэкранный промежуточный экран перекрывал исходный макет и сменялся другим экраном. Отметка рядом с результатом сохраняет ощущение выпуска и доступ к управлению."
alternatives: ["Сохранить полноэкранную заставку и изменить длительность"]
evidence: ["s-2026-12-03-72", "s-2026-12-03-73"]
```

```decision
id: D-056
date: 2026-12-03
title: "Связать решения с конкретными деталями макета"
decision: "Начинать разбор исторической ошибки с реконструкции перехода, а исходный код раскрывать по запросу. Для браузерной находки открывать только тот элемент, который указан в измерении. Показывать условные риски как правила модели."
reason: "Пользователь сначала видит проблему с позиции посетителя. Код остаётся доступен как доказательство. Отдельная отметка источника помогает отличить два похожих переполнения экрана."
alternatives: ["Начать проверку с чтения кода и показать общий макет для всех замечаний"]
evidence: ["s-2026-12-03-72", "s-2026-12-03-74", "s-2026-12-03-75"]
```

```decision
id: D-057
date: 2026-12-03
title: "Сверять перенос визуальных изменений с исходным прохождением"
decision: "Переносить утверждённые визуальные и инженерные изменения с сохранением авторства. Сравнивать фактическое движение, композицию и формулировки в одном и том же прохождении на настольном и телефонном размерах."
reason: "Интеграционный кандидат P7.3 прошёл 126 браузерных тестов и при этом потерял часть утверждённых движений, текста вступления и причин для найма. Независимое сравнение позволило восстановить нужные элементы и указать источник каждой ошибки."
alternatives: []
evidence: ["s-2026-12-03-77", "s-2026-12-03-78", "s-2026-12-03-79", "s-2026-12-03-83", "s-2026-12-03-84"]
```

```decision
id: D-058
date: 2026-12-03
title: "Разделить историческое расследование и план ревью посетителя"
decision: "После завершения исторического опыта показать отдельный вход в план работы с AI. Сохранять самостоятельное состояние плана, объяснять оставшиеся действия и восстанавливать соответствующий этап при открытии сохранённой ссылки."
reason: "При ручной приёмке P7.4 владелец не сразу понял, как закончить третью главу. При проверке P7.5 переход в той же вкладке открывал другой этап, чем тот же сохранённый план в новой вкладке."
alternatives: []
evidence: ["s-2026-12-03-81", "s-2026-12-03-82", "s-2026-12-03-84"]
```

```decision
id: D-059
date: 2026-12-04
title: "Хранить независимо восстанавливаемые контрольные точки и превью"
decision: "Перед P7.6 сохранить теги четырёх утверждённых версий, проверить восстановление из Git bundle и идентичность файлов отдельно открываемого локального превью P7.5. Сохранить исходные записи движения перед изменениями."
reason: "Прежний творческий откат потребовал повторной интеграции. Неизменные исходники, сборка и записи дают проверяемую точку сравнения и восстановления."
alternatives: []
evidence: ["s-2026-12-03-77", "s-2026-12-03-79", "s-2026-12-03-82", "s-2026-12-04-85", "s-2026-12-04-86"]
```

```decision
id: D-060
date: 2026-12-04
title: "Показывать цену всего оставшегося ревью перед действием"
decision: "Реконструкция ведёт по четырём действиям от воспроизведения до повторной проверки. В отдельном плане можно выбрать отдельные проверки, отменить их или начать все оставшиеся за показанную цену. Обе цены учитывают снятие исправления, которое заменяет новое ревью. При нехватке часов массовое действие оставляет план без изменений. Сводка объясняет, что остаётся при переходе к отделке."
reason: "В прежнем порядке выход из главы предшествовал выбору обычных проверок. В новом порядке посетитель видит последствия своих решений до перехода, а движок списывает только фактически выбранные часы."
alternatives: []
evidence: ["s-2026-12-04-85", "s-2026-12-04-86", "s-2026-12-04-87"]
```

```decision
id: D-061
date: 2026-12-04
title: "Ставить итог проверки и решение о выпуске перед деталями"
decision: "Сначала показать состояния проверки и доступное решение о выпуске, затем замечания, успешные проверки и доказательства реального проекта. Сохранить раздельные источники браузерных замеров и правил модели. После изменения результата или навигации между сохранёнными планами, включая возврат через историю, запросить решение заново."
reason: "В P7.5 путь до выпуска требовал прокрутки подробного отчёта. Новый порядок сохраняет проверку и исправление замечаний, а решение применяется к текущему результату."
alternatives: []
evidence: ["s-2026-12-03-83", "s-2026-12-04-85", "s-2026-12-04-87", "s-2026-12-04-89"]
```

```decision
id: D-062
date: 2026-12-04
title: "Разрешить раскрытие сравнения слоя внутри карточки на телефоне"
decision: "Изменить размещение сравнения в четвёртой главе только на мобильных размерах с сохранением утверждённой настольной компоновки, движения, преобразований, управления и механики сравнения."
reason: "Владелец разрешил ограниченную правку, чтобы выбранный слой и последствия добавления было легче связать. Приёмка включает сравнение с P7.5 и проверку прокрутки, касаний, обратной связи бюджета и доступности."
alternatives: []
evidence: ["s-2026-12-04-85", "s-2026-12-04-88", "s-2026-12-04-91", "s-2026-12-04-92"]
```

```decision
id: D-063
date: 2026-12-05
title: "Утвердить P7.6 как неизменную основу P7.7"
decision: "Зафиксировать 3881cff, точный архив сборки и отдельно доступное превью P7.6. Все дальнейшие изменения вести в отдельных рабочих копиях."
reason: "Владелец принял эту версию с оценкой примерно 9,2 из 10 и сохранил утверждённое оформление. Контрольная точка нужна для проверяемого сравнения и восстановления."
alternatives: []
evidence: ["s-2026-12-04-93", "s-2026-12-05-94", "s-2026-12-05-95"]
```

```decision
id: D-064
date: 2026-12-05
title: "Указывать тип доступного источника постановки"
decision: "Давать нейтральную ссылку на источник постановки. В самом архиве указывать, где полный текст, дословная выдержка или пересказ. При проверке требований MOX указывать, какой текст был доступен."
reason: "Общая подпись о полном тексте обещала больше, чем содержали некоторые архивы. Внутреннее изложение требований сохраняет историю, но само по себе не подтверждает полноту исходного задания."
alternatives: []
evidence: ["s-2026-12-05-94", "s-2026-12-05-96"]
```

```decision
id: D-065
date: 2026-12-05
title: "Рекомендовать проверку и подтверждать текущие риски выпуска"
decision: "Рядом со сводкой предложить проверку макета как основное действие и явно обозначить выпуск без проверки. Показывать прогноз и измеренный отчёт с их происхождением. Оставить вторичное действие повторного замера рядом с выпуском. Привязать подтверждение к текущему плану, попытке проверки и принятым рискам, включая браузерные находки вне прогноза."
reason: "Пустой прогноз без замеров мог выглядеть как успешная проверка. Изменение списка рисков или открытие сохранённого плана требует нового решения о выпуске."
alternatives: []
evidence: ["s-2026-12-05-94", "s-2026-12-05-97", "s-2026-12-05-100"]
```

```decision
id: D-066
date: 2026-12-05
title: "Уточнять действие расследования и восстанавливать отдельный контекст ревью"
decision: "Привязывать заголовок и следующий шаг к текущему этапу исторического случая. Развести ожидаемый и наблюдаемый переход, объяснение причины и решение посетителя в модели. Хранить состояние подсказок в пределах текущего посещения, восстанавливая выбор задач из открытой ссылки."
reason: "Постановка P7.7 требует понятного перехода от исторического сбоя к решениям посетителя. Проверка нашла перенос кнопки следующей задачи между двумя сохранёнными планами."
alternatives: []
evidence: ["s-2026-12-05-94", "s-2026-12-05-98"]
```

```decision
id: D-067
date: 2026-12-05
title: "Показывать эффект слоя на примере и сохранять видимый фокус"
decision: "Разделять настоящие замеры макета и иллюстрации поведения. Демонстрировать видимый и отсутствующий фокус визуальными примерами. Управлять ими одной настоящей кнопкой с видимой клавиатурной рамкой."
reason: "Одна из демонстрационных кнопок скрывала собственный фокус и оставалась остановкой в порядке Tab. Отдельная кнопка сохраняет смысл иллюстрации и доступное управление."
alternatives: []
evidence: ["s-2026-12-05-102", "s-2026-12-05-103"]
```

```decision
id: D-068
date: 2026-12-07
title: "Принять исправленный P7.7 и завершить творческую доработку"
decision: "Считать dc0f2d625c275da92395d5881cb81745b108f0d2 принятой версией продукта. Ограничить предрелизную работу документацией, карточкой автора и необходимой проверкой готовности. Публикация, развёртывание и слияние требуют отдельного разрешения владельца."
reason: "После исправления пяти замечаний Claude Code независимо проверил зафиксированный кандидат, дал PASS и подтвердил сохранение утверждённого движения. Владелец принял тот же коммит."
alternatives: []
evidence: ["s-2026-12-07-104", "s-2026-12-07-105", "s-2026-12-07-106", "s-2026-12-07-107"]
```

```decision
id: D-069
date: 2026-12-07
title: "Отделить ретроспективную оценку работы автора от часов симуляции"
decision: "Записать период 2–7 декабря 2026 года, ориентир около 30 часов личного участия и более узкий дневной итог 23–25 часов по памяти. Связать дневные оценки с этапами по датам записей, оставив длительности отдельных фаз и сессий неизвестными. Сохранить подтверждённые 25,5 модельного часа в симуляции."
reason: "Владелец не вёл точный хронометраж. Записи подтверждают порядок работ, а дневная ретроспектива описывает личную занятость. Время автономного выполнения AI и расход токенов надёжно не фиксировались."
alternatives: []
evidence: ["s-2026-12-02-57", "s-2026-12-07-107"]
```

```decision
id: D-070
date: 2026-12-07
title: "Принять мобильное исправление и разрешить выпуск"
decision: "Принять 3e139c50be0e256b6193991b03a7224ae2b15eff как исправление мобильной компоновки. Сохранить принятую настольную компоновку, движение и механику. Объединить исправление и выпустить его после успешного CI. Подача в MOX остаётся за владельцем."
reason: "Владелец обнаружил, что закреплённые панели мешают чтению на телефоне. Замеры и регрессионные тесты подтвердили освобождение места для текста и действий. Владелец завершил приёмку на Samsung Galaxy M15 и сообщил о независимом PASS Claude Code по тому же коммиту."
alternatives: []
evidence: ["s-2026-12-07-108", "s-2026-12-07-109", "s-2026-12-07-110"]
```
