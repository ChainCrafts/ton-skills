# Monorepo Bootstrap Rules

The current bootstrap scope is intentionally narrow:

- `apps/web`
- `packages/content-engine`
- `packages/search`
- `packages/taxonomy`
- `packages/ton`
- `packages/telegram`
- `templates/tma-next-ton-connect`
- `examples/minimal-ton-connect`
- root scripts, tests, and CI

Everything else in `apps/`, `packages/`, `templates/`, `examples/`, and `infra/` stays out of the active workspace until it has a real build contract. That avoids empty stubs breaking installs and keeps the package graph honest.

## Build Artifacts

- Application and package build output goes to `dist/` inside each workspace package.
- Generated content data goes to `data/generated/`.
- Human-authored source content stays in `content/`.

`content/` is source of truth. `data/generated/` is tool-owned output and should be recreated through `pnpm build:content`, not edited manually.

## Import Boundaries

- Apps may import packages only through workspace package names such as `@tonskills/content-engine`.
- Packages may import other packages only through workspace package names.
- Apps must not import from other apps.
- No code outside `packages/content-engine` should read from `content/` or write into `data/generated/` directly.

This keeps runtime access to content generation behind one package boundary and prevents deep relative imports from becoming implicit architecture.

## TypeScript Path Strategy

Root TypeScript path aliases point package names at source during development:

- `@tonskills/content-engine` -> `packages/content-engine/src/index.ts`
- `@tonskills/search` -> `packages/search/src/index.ts`
- `@tonskills/taxonomy` -> `packages/taxonomy/src/index.ts`
- `@tonskills/ton` -> `packages/ton/src/index.ts`
- `@tonskills/telegram` -> `packages/telegram/src/index.ts`

Package `exports` resolve to source in the `development` condition for local scripts and to `dist/` for built runtime entry points.

## Operational Rules

- `pnpm dev` starts `apps/web`.
- `pnpm build:content` writes `data/generated/content-manifest.json`.
- `pnpm build` runs `build:content` first, then builds the workspace graph.
- `pnpm lint`, `pnpm typecheck`, and `pnpm test` are scoped to the bootstrapped surface area only.

## First Execution Assets

The first approved execution-asset expansion is intentionally small:

- `templates/tma-next-ton-connect` is the only real starter.
- `examples/minimal-ton-connect` exists only as a proof fixture for shared TON helpers.
- `packages/ton` and `packages/telegram` stay thin and are justified only by reuse between that starter and example.

This is not permission to bring the rest of `templates/` or `examples/` online. Additional starters and examples remain placeholders until they have their own explicit build and test contract.

The repo is ready for product work once those commands are stable. API apps, Docker plumbing, release automation, and monitoring stay out until they have real requirements.
