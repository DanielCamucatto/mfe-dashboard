# mfe-dashboard · Micro-frontends with Module Federation 2.0

[![CI](https://github.com/DanielCamucatto/mfe-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/DanielCamucatto/mfe-dashboard/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/demo-live-7c5cff)](https://danielcamucatto.github.io/mfe-dashboard/)

A campaign dashboard split into **three independently built and deployed apps**: a React **shell** (host) and two **remotes**, `campaigns` and `analytics`. It goes beyond "hello world" and covers the problems you hit in production: shared singletons, cross-app communication, a remote going down, and runtime URLs.

**Live demo:** [danielcamucatto.github.io/mfe-dashboard](https://danielcamucatto.github.io/mfe-dashboard/) · each remote also runs alone: [/campaigns](https://danielcamucatto.github.io/mfe-dashboard/campaigns/) · [/analytics](https://danielcamucatto.github.io/mfe-dashboard/analytics/)

![Analytics remote inside the shell](docs/analytics.png)

## Architecture

```
                ┌────────────────────── shell (host) :4300 ──────────────────────┐
                │ layout · routing · toasts · RemoteBoundary · registerRemotes   │
                └───────┬───────────────────────────────────────────┬───────────┘
          loadRemote("campaigns/App")                  loadRemote("analytics/App" | "analytics/KpiWidget")
                        ▼                                           ▼
            campaigns remote :4301                       analytics remote :4302
            create / delete campaigns                    KPIs and channel breakdown
                        │                                           ▲
                        └──── emit("campaign:created") ── @mfe/events ┘   (no imports between remotes)

  Shared as Module Federation singletons: react · react-dom · @mfe/ui (design tokens + components) · @mfe/events
```

| Package | Role |
|---|---|
| `apps/shell` | Host. Owns layout, routing, global UI (toasts) and error isolation. Registers remotes **at runtime** |
| `apps/campaigns` | Remote. Exposes `./App`; owns campaign state; emits events |
| `apps/analytics` | Remote. Exposes `./App` and `./KpiWidget` (embedded on the shell home) |
| `packages/ui` | Design system: CSS custom-property tokens + `Button`, `Card`, `Badge`, `Stat` |
| `packages/events` | Typed event bus: the **only** contract between micro-frontends |

## What this example shows

- **Independent deploys.** The shell knows *where* each remote lives (`mf-manifest.json`), not *which version*. Each app's URL comes from an env var at build time (`CAMPAIGNS_URL`, `ANALYTICS_URL`, `SHELL_URL`).
- **Failure isolation.** If a remote is down, only its area shows a fallback; navigation and the other remote keep working. "Tentar de novo" reloads it without a page refresh.
  ![Fallback when the analytics remote is down](docs/fallback.png)
- **Runtime remotes, on purpose.** With remotes declared in the build config, one unreachable remote at startup broke the *whole* shell (found by the E2E test). Registering them with `registerRemotes` + `loadRemote` keeps the failure local.
- **Singletons that are really shared.** `react`, `react-dom`, `@mfe/ui` and `@mfe/events` are singletons. The proof: `analytics` is not mounted when a campaign is created, yet it shows it, because it replays the history of the *same* `@mfe/events` instance.
- **Typed contracts, no coupling.** Remotes never import each other. Events are typed in one place (`MfeEvents`), checked by TypeScript on both sides.
- **Standalone development.** Each remote has its own `bootstrap` and runs alone on its port.
- **CORS allowlist.** Remotes only accept cross-origin requests from the shell's origin, not `*`.

## Run it

```sh
npm install
npm run dev        # shell :4300 · campaigns :4301 · analytics :4302 (HMR)
```

Production build:

```sh
npm run build && npm run preview
```

## Tests

```sh
npm test           # Vitest: event bus + RemoteBoundary (skeleton, fallback, real retry, reuse across routes)
npm run e2e        # Playwright against the production builds of all three apps
```

The E2E suite composes the remotes in the shell, checks the event flowing from `campaigns` to `analytics`, **blocks the analytics remote at the network level** to verify the fallback and recovery, and opens each remote standalone. To reuse an existing Chromium instead of `npx playwright install`, set `CHROMIUM_PATH`.

## Stack

React 19 · TypeScript · Module Federation 2.0 (`@module-federation/enhanced`) · Rsbuild (Rspack, webpack-compatible) · React Router · npm workspaces · Vitest + Testing Library · Playwright · GitHub Actions · GitHub Pages

## Author

Built by [Daniel Camuçatto](https://danielcamucatto.dev.br/?utm_source=github&utm_medium=readme&utm_campaign=mfe-dashboard), who writes about software engineering and security with AI agents at [danielcamucatto.dev.br/artigos](https://danielcamucatto.dev.br/artigos/?utm_source=github&utm_medium=readme&utm_campaign=mfe-dashboard) (pt-BR).

## License

MIT
