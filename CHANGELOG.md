# Changelog

All notable user-visible changes will be recorded here as the product evolves. Releases follow semantic versioning and Conventional Commits.

## Unreleased

- Defined the commercial web/mobile reporting platform architecture.
- Established engineering, API, security, review, shipping, and operational standards.
- Deferred production-edge and speech/AI provider selection until their operating constraints are known.
- Updated the [engineering direction](docs/decisions/ADR-0005-reporting-foundation.md): Expo/React Native first, React web later, one Express + Zod API and direct PostgreSQL access with `pg`. No runtime migration in this change.
