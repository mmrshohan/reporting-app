# Report

Report is a mobile-first reporting app for individuals and organizations. The core journey is **type or hold to dictate → review the text and workspace → submit**. A draft stays local through connection failures. Only the server can confirm submission.

## Start here

- **On `main`:** engineering documentation and configuration templates. There is no runnable app or root `package.json` on this branch yet.
- **In the [mobile prototype](https://github.com/mmrshohan/reporting-app/tree/2cd15613caf26794eb3b729397f0170f8c665833):** real React Native onboarding screens, shared tokens and a component viewer. Authentication is simulated. See [how to run it](#local-development) and the [onboarding spec](docs/superpowers/specs/2026-12-11-onboarding-auth-ui.md).
- **Next:** connect identity and workspace access to the API, then deliver offline drafts, review, retry-safe submission and transcription. Build the React web client against the same contract.
- **Later:** summaries, task suggestions and authorized integrations via MCP, OAuth and webhooks. See [AI boundaries](docs/AI.md).

Read the [product scope](docs/OVERVIEW.md) and [current stack decision](docs/decisions/ADR-0005-reporting-foundation.md) first. The layout and stack below describe the target, not installed services.

## Stack

| Layer | Choice |
|---|---|
| Web | React and TypeScript; build tooling deferred |
| Mobile | Expo SDK, React Native, TypeScript, Hermes, Metro, Expo Router |
| API | Node.js LTS, TypeScript, Express modular monolith, Zod validation |
| Database | Self-hosted PostgreSQL with node-postgres (`pg`) and versioned SQL migrations |
| Contract | Versioned REST, generated OpenAPI, and generated TypeScript client |
| Deployment | Docker Compose on a VPS; production HTTPS edge selected at deployment |
| AI and speech | Provider-neutral server adapters; editable transcripts first |

The active foundation is in [TECH_STACK.md](docs/TECH_STACK.md) and [ADR-0005](docs/decisions/ADR-0005-reporting-foundation.md). Deferred deployment and provider choices are recorded in [ADR-0003](docs/decisions/ADR-0003-deferred-edge-and-ai-providers.md).

## Planned repository layout

```text
apps/
  web/                 React web client (planned)
  mobile/              Expo and React Native application
  api/                 Node.js and Express API (planned)
packages/
  api-client/          generated TypeScript API client
  design-tokens/       shared visual constants
  config/              shared TypeScript configuration
database/
  migrations/          reviewed SQL migrations for PostgreSQL
infrastructure/        Docker Compose and deployment configuration
docs/                   product, architecture, engineering, and operations
```

## Documentation reading order

1. [Product overview](docs/OVERVIEW.md)
2. [Non-negotiable rules](docs/RULES.md)
3. [Technical foundation](docs/TECH_STACK.md)
4. [Architecture](docs/ARCHITECTURE.md)
5. [Engineering standards](docs/ENGINEERING.md)
6. [API standards](docs/API.md)
7. [Security](docs/SECURITY.md)
8. [Design system](docs/DESIGN.md) and [roles](docs/ROLES.md)
9. [Contribution workflow](CONTRIBUTING.md)
10. [Code review](docs/CODE_REVIEW.md)
11. [Shipping](docs/SHIPPING.md)
12. [Architecture decisions](docs/decisions/)
13. [Operational runbooks](docs/runbooks/)

## Local development

To preview the mobile UI, use Node.js 22 or later and pnpm 10.28.0. Run these commands from a **fresh clone** with access to the repository. The detached checkout is a reproducible preview; create a feature branch before editing.

```sh
git clone https://github.com/mmrshohan/reporting-app.git
cd reporting-app
git switch --detach 2cd15613caf26794eb3b729397f0170f8c665833
pnpm install --frozen-lockfile
pnpm prototype
```

Open [the viewer](http://localhost:7420/prototype). These additional commands also apply to the prototype checkout only:

```sh
pnpm dev              # Expo dev server for simulators and devices
pnpm lint             # formatting and ESLint
pnpm typecheck        # strict TypeScript across the workspace
pnpm test             # current tests (Vitest; Jest migration planned)
pnpm format           # apply formatting
```

The prototype viewer runs the real mobile app inside a phone frame, with every screen one click away, light and dark appearance, and small, standard and large iPhone sizes. Keep port 7420 free. Opening `http://localhost:7420` on a desktop browser redirects to the viewer; a phone-sized browser gets the app itself. Web previews use iOS transitions; verify native behavior (keyboard, haptics, sheets) in a development build on a simulator or device.

Shared components get a page under **Components** in the viewer (`/components/<name>`) that shows each variant and state at real size. The pages also open in development builds on a device, where press feel and haptics are real; release builds redirect them to the app.

Docker Compose for PostgreSQL and the production-shaped local environment arrives with the API. No setup command should depend on undocumented machine state.

## Guiding principle

Powerful but not chaotic: use common tools, keep boundaries explicit, automate mechanical standards, and never trade user data safety for development speed.
