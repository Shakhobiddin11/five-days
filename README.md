# FIVE DAYS / ПЯТЬ ДНЕЙ

Интерактивная производственная неделя: пять дней и 30 модельных часов, чтобы создать продукт. Выбор посетителя будет влиять на сборку сайта; реальные решения и работа с AI будут подкреплены журналом разработки. Сейчас реализован каркас Phase 0: навигация и стилизованные экраны без механик симуляции.

An interactive production week: five days and 30 simulated hours to ship a product. Visitor choices will shape the site, with real development evidence explaining the AI workflow. Phase 0 currently provides the visual shell and placeholder routes.

## Live link

[Phase 0 production deployment](https://five-days-rho.vercel.app)

## Requirements

Node.js **24.14.0 LTS** (pinned in `.nvmrc` and `package.json`), npm, Git. Use `nvm use` if your version manager supports it.

## Run

```sh
npm ci
npm run dev
```

## Test and build

```sh
npm run typecheck
npm run lint
npm test
npm run scan:secrets
npm run build
npx playwright install chromium
npm run e2e
npm run preview
```

`npm run e2e` builds and starts its own preview server on `127.0.0.1:4173`; stop any existing preview there first. Both Chromium projects test the built app under the headers from `vercel.json`. In CI, Playwright installs Linux browser dependencies with `--with-deps`.

## Engine and preview playground

With `npm run dev`, open `/#/dev/preview` to try the four preview stages, switch between the 375 px phone and 1280 px desktop frames, load preset runs, and inspect the state and predicted findings as JSON. The `run` value in the hash restores the run on reload, and stage transitions support browser Back and Forward. Playwright uses a second dev server on port `4174` for these checks.

The production build serves the Phase 0 journey shell. The playground and its controls are development-only.

`npm run format` formats source files. The approved specification, owner worklog, decision history and original Phase 0 prompt are excluded to preserve them.

## Development builds and submission

`dev` and `build` generate an empty evidence stub and work with placeholder links. Parsing the worklog is deferred to P6. The build is host-agnostic (`base: './'`); routing uses hashes and needs no server rewrites. Fonts are bundled locally; no external runtime requests are needed.

```sh
npm run validate:submission
```

This separate final gate **still exits 1** because the featured case and `MY_WEEK` are placeholders and evidence parsing is pending. It is non-blocking in CI until P7.

## Project map

| Path                       | Purpose                                                               |
| -------------------------- | --------------------------------------------------------------------- |
| `src/app/`                 | Hash router, versioned run codec and React state with URL history     |
| `src/components/`          | Top bar, accessible native dialog menu, static device frame           |
| `src/screens/`             | Intro, shared day placeholder, release redirect, section placeholders |
| `src/content/`             | Russian scenario catalogue, Zod schemas, copy and links               |
| `src/engine/`              | Pure simulation, budgets, normalization, selectors and presets        |
| `src/preview/`             | Staged miniature, quality layers, defects and scaled device frames    |
| `src/dev/`                 | Development-only preview and run-state playground                     |
| `src/styles/`              | Tokens, self-hosted fonts, reset and global styles                    |
| `scripts/`                 | Evidence stub, submission checklist, tracked-file secret scan         |
| `e2e/`                     | Chromium journey, navigation, keyboard, layout and CSP checks         |
| `.github/workflows/ci.yml` | Required core checks and non-blocking submission gate                 |
| `vercel.json`              | Security headers; also applied to Vite preview for verification       |

The production journey controls and preview dock/sheet arrive in Phase 3. Real quality scanning and evidence parsing belong to later phases.

## Planning and evidence

- [Specification](SPEC.md)
- [Decisions](DECISIONS.md)
- [AI worklog](AI_WORKLOG.md)
- [Phase 0 instructions](docs/codex/P0-prompt.md)
