# ADR-0005 — Mobile-first reporting with Express and direct PostgreSQL

- **Status:** Accepted
- **Deciders:** Product owner and CTO
- **Supersedes:** [ADR-0004](ADR-0004-typescript-modular-monolith.md) as the stack baseline. [ADR-0003](ADR-0003-deferred-edge-and-ai-providers.md) still governs provider and deployment choices.

## Context

Report starts with one reliable workflow: type or dictate, review the content and destination, then submit to a personal or organization workspace. One engineer must be able to follow that workflow across clients, API and storage. The mobile UI already runs against a simulated authentication client. The independent API and web application have not yet been scaffolded.

## Decision

- Keep strict TypeScript in a pnpm monorepo. Build the actual mobile app first with React Native, Expo, Hermes, Metro and Expo Router. Support local native builds without requiring hosted Expo services.
- Build a separate React web client after the mobile flow stabilizes. Defer web build tooling; neither Next.js nor Vite is a prerequisite. The Expo browser preview is not the web product.
- Run one Node.js LTS modular monolith. Use Express directly instead of NestJS. Group by product domain, validate boundaries with Zod, generate OpenAPI for versioned REST and derive one TypeScript client for both platforms.
- Use self-hosted PostgreSQL with node-postgres (`pg`), parameterized SQL and versioned migrations instead of Prisma. Keep authentication and authorization in the product using reviewed security libraries.
- Save drafts locally before relying on connectivity. Separate a local save from confirmed submission. Preserve originals and treat provider-generated content as suggestions.
- Standardize on Jest, Maestro and Playwright. Keep the existing Vitest suites running until a separately verified migration preserves coverage. This decision changes documentation, not installed dependencies.

## Trade-offs

Express and direct SQL remove framework and ORM conventions. We must explicitly own validation, request context, error mapping, transaction scope, row mapping and migration history. Prove those boundaries with contract checks and real PostgreSQL tests.

Separate native apps, a Go or Rust service and a Python AI backend add build and operational costs without a measured need today. Revisit through an ADR if device profiling, load tests or a model requirement shows a concrete gap. Avoid adding services for anticipated traffic alone.

## Delivery order

1. Preserve the mobile UI, shared tokens and component catalog. Check the [onboarding spec](../superpowers/specs/2026-12-11-onboarding-auth-ui.md) against the rendered app.
2. Deliver complete mobile slices through the API and database: identity and workspace access, draft recovery, review and idempotent submission, then transcription with failure recovery.
3. Build web on the same contract. Add AI recommendations, task conversion and authorized integrations only when their behavior and permissions are specified. Future MCP tools call the same services as REST.

See the [stack reference](../TECH_STACK.md) for tools and [architecture](../ARCHITECTURE.md) for boundaries.
