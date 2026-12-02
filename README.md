# FIVE DAYS / ПЯТЬ ДНЕЙ

Интерактивное тестовое задание для MOX от Шахобиддина Олимжонова. За пять дней и 30 модельных часов посетитель выбирает объём работ, делегирует задачи, проверяет результат AI и выпускает свой вариант сайта. Макет меняется вместе с решениями. Перед выпуском приложение показывает измерения макета в браузере и отдельно — риски по правилам модели.

«Пройти симуляцию» открывает День 1. «Сразу к разбору проекта» открывает три причины работать с автором, доказательства и контакты. В сравнении доступна подтверждённая модель недели на 25,5 часа. Фактическое время и токены берутся из журнала, где данные доступны. Реальная ошибка перехода и моделируемый дефект в макете показаны отдельно.

[Production site](https://five-days-rho.vercel.app) · [Combined P7.1 manual acceptance](docs/codex/P7.1-manual-acceptance.md) · [Submission checks](docs/codex/P7-acceptance.md)

## Run

Node.js **24.14.0** is pinned in `.nvmrc` and `package.json`.

```sh
npm ci
npm run dev
```

For the built app, run `npm run build` and `npm run preview`, then open [the local preview](http://127.0.0.1:4173/#/). The preview mirrors the deployment headers.

## Verify

```sh
npm run typecheck
npm run lint
npm test
npm run scan:secrets
npm audit --omit=dev
npm run validate:submission
npm run build
npx playwright install chromium
npm run e2e
```

Playwright starts its own production preview on port 4173 and a dev server on port 4174. Stop existing servers on those ports before running it. The two Chromium projects cover desktop and phone layouts.

`npm run dev` and `npm run build` generate visitor-facing evidence from `AI_WORKLOG.md` and `DECISIONS.md`. Strict submission validation checks provenance, source references, links, and the finalized week. GitHub evidence links follow repository permissions.

The app is static, with hash routing and locally bundled fonts. The development-only `/#/dev/preview` playground covers all preview stages and exposes the simulated state.

## Project map

| Path                                | Purpose                                                        |
| ----------------------------------- | -------------------------------------------------------------- |
| `src/app/`                          | Hash routing, run state, and versioned URL sharing             |
| `src/engine/`                       | Scenario transitions, budgets, and presets                     |
| `src/journey/` and `src/preview/`   | Day controls, staged preview, and device frames                |
| `src/qa/`                           | Browser measurements, modeled rules, and source reconciliation |
| `src/finale/`                       | Personalized recap, evidence comparison, and sharing           |
| `src/content/` and `src/evidence/`  | Russian copy, validated evidence, and actual aggregates        |
| `src/screens/` and `src/workflow/`  | Journey, Workflow, and Stack                                   |
| `scripts/` and `.github/workflows/` | Build-time evidence, strict validation, secret scan, and CI    |
| `e2e/`                              | Chromium browser checks and fixture-based verification         |

[Specification](SPEC.md) · [Decisions](DECISIONS.md) · [AI worklog](AI_WORKLOG.md)
