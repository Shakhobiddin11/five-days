# FIVE DAYS / ПЯТЬ ДНЕЙ

Интерактивная производственная неделя: пять дней и 30 модельных часов, чтобы создать продукт. Выбор посетителя будет влиять на сборку сайта; реальные решения и работа с AI будут подкреплены журналом разработки. Сейчас реализован каркас Phase 0: навигация и стилизованные экраны без механик симуляции.

An interactive production week: five days and 30 simulated hours to ship a product. Visitor choices will shape the site, with real development evidence explaining the AI workflow. Phase 0 currently provides the visual shell and placeholder routes.

## Live link

TBD — the owner connects the repository to Vercel after reviewing Phase 0.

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

`npm run format` formats source files. The approved specification, owner worklog, decision history and original Phase 0 prompt are excluded to preserve them.

## Development builds and submission

`dev` and `build` generate an empty evidence stub and work with placeholder links. Parsing the worklog is deferred to P6. The build is host-agnostic (`base: './'`); routing uses hashes and needs no server rewrites. Fonts are bundled locally; no external runtime requests are needed.

```sh
npm run validate:submission
```

This separate final gate **intentionally exits 1 in P0**, listing missing GitHub/worklog/site links, FEATURED_CASE, MY_WEEK and evidence parsing. It is non-blocking in CI until P7.

## Project map

| Path                       | Purpose                                                               |
| -------------------------- | --------------------------------------------------------------------- |
| `src/app/`                 | Pure hash router and subscription hook; opaque query preservation     |
| `src/components/`          | Top bar, accessible native dialog menu, static device frame           |
| `src/screens/`             | Intro, shared day placeholder, release redirect, section placeholders |
| `src/content/`             | Russian copy, null external links, generated evidence (ignored)       |
| `src/styles/`              | Tokens, self-hosted fonts, reset and global styles                    |
| `scripts/`                 | Evidence stub, submission checklist, tracked-file secret scan         |
| `e2e/`                     | Chromium journey, navigation, keyboard, layout and CSP checks         |
| `.github/workflows/ci.yml` | Required core checks and non-blocking submission gate                 |
| `vercel.json`              | Security headers; also applied to Vite preview for verification       |

Engine, preview logic, quality checks, evidence parsing and finale content belong to later phases.

## Planning and evidence

- [Specification](SPEC.md)
- [Decisions](DECISIONS.md)
- [AI worklog](AI_WORKLOG.md)
- [Phase 0 instructions](docs/codex/P0-prompt.md)
