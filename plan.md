# TONSkills Implementation Plan

This document assumes the repo structure is fixed and optimizes for shipping a useful TON-native product fast, not for filling every folder.

## 1. EXECUTIVE IMPLEMENTATION STRATEGY

### Correct Build Order

1. Make the monorepo install, lint, typecheck, and boot a minimal `apps/web`.
2. Define the content contract before writing lots of content.
3. Seed a small, high-value corpus of real TON content before building broad surfaces.
4. Build the content engine and generated manifests.
5. Build the web shell and render skills first.
6. Expose raw `SKILL.md` endpoints and `llms.txt` surfaces early.
7. Add recipes, checklists, compare, and glossary only after the skill pipeline is solid.
8. Ship one excellent starter template and a few minimal examples.
9. Add search after there is enough content to search.
10. Harden testing, CI, previews, and contributor flows.
11. Only then consider `apps/api`, `apps/worker`, `apps/playground`, richer TON wrappers, agent features, analytics, and release automation.

### Critical Path

The critical path is:

`content contract -> seed corpus -> content engine -> generated manifest -> web routing/rendering -> raw agent endpoints -> search/template polish -> launch`

If any of these is weak, the product feels fake:

- Weak content contract means content becomes inconsistent and unmaintainable.
- Weak content engine means routing, search, and LLM surfaces drift.
- Weak skill pages mean the product is not useful to humans.
- Missing raw endpoints means the agent-friendly promise is not real.
- Too many empty categories make the site look complete but feel hollow.

### What Must Be Built First

- Root workspace tooling that actually runs.
- `packages/config`, `packages/taxonomy`, and `packages/content-engine`.
- `content/root` and a small seed set of real skill content.
- `scripts/build-content.ts`, `scripts/validate-content.ts`, `scripts/build-llms.ts`.
- `apps/web` shell, `/skill`, `/skill/[slug]`, and raw `SKILL.md` routes.
- A small but real set of recipes, checklists, compare pages, and glossary terms.
- Basic tests for schema, links, routing, and llms outputs.

### What Must Be Stubbed

- `apps/web/src/app/api/*` except possibly a trivial `feedback` handler later.
- `packages/ui` as a very thin package or near-empty export surface.
- `packages/ton`, `packages/telegram`, `packages/agent`, `packages/analytics`.
- `infra/docker`, `infra/monitoring`, `infra/ci/github-actions`.
- `scripts/sync-providers.ts`, `scripts/release.ts`, `scripts/seed-dev-db.ts`, `scripts/generate-og-images.ts`, `scripts/check-external-links.ts`.

### What Must Be Deferred

- Separate backend in `apps/api`.
- Background jobs in `apps/worker`.
- Playground demos in `apps/playground`.
- Embeddings, rerankers, vector search, and `/api/ask`.
- Release automation, release-please, Docker, uptime alerts, custom analytics dashboards.
- A large template catalog.
- A full TON abstraction package before repeated patterns exist.

### Real Product vs Supporting Infrastructure

Real product:

- `content/`
- `templates/`
- `examples/`
- `packages/content-engine`
- `packages/taxonomy`
- `packages/search`
- `apps/web`
- `scripts/build-content.ts`
- `scripts/validate-content.ts`
- `scripts/build-llms.ts`
- `scripts/build-search.ts`

Supporting infrastructure:

- Root workspace config
- `packages/config`
- `packages/ui`
- `tests/`
- `.github/`
- `infra/`
- `docker-compose.yml`
- `apps/api`
- `apps/worker`
- `apps/playground`
- `packages/agent`
- `packages/analytics`

### Prioritization Buckets

Must build now:

- `apps/web`
- `content/root`
- `content/skills` for the first core skills
- `content/recipes`, `content/checklists`, `content/compare`, `content/glossary` with a limited initial set
- `packages/config`
- `packages/taxonomy`
- `packages/content-engine`
- `scripts/build-content.ts`
- `scripts/validate-content.ts`
- `scripts/build-llms.ts`
- core tests and CI basics

Build later:

- `packages/search`
- `templates/tma-next-ton-connect`
- selected `examples/`
- `packages/ton`
- `packages/telegram`
- preview deployment docs
- richer SEO and OG generation

Keep as empty scaffolding for now:

- `apps/api`
- `apps/worker`
- `apps/playground`
- `packages/agent`
- `packages/analytics`
- `packages/eslint-config`
- `content/providers`
- `apps/web/src/app/api/ask`
- `apps/web/src/app/api/reindex`
- `apps/web/src/app/api/preview`
- `infra/docker`
- `infra/monitoring`

Remove or postpone until proven necessary:

- Actual implementation of `reranker.ts`, `embeddings.ts`, `analytics.ts`, `github.ts`
- `generate-skill-router.ts` as anything more than a thin helper
- contributor pages and changelog pages backed by dynamic data
- more than one polished template before the first is strong
- extracting shared UI too early

## 2. PHASED IMPLEMENTATION PLAN

### Phase 0: Repo Bootstrap and Monorepo Foundations

Goal:

- Make the repo installable, runnable, and testable with one minimal Next app.

Why this phase comes now:

- Without a stable dev loop, every later phase becomes slower and riskier.

Exact folders involved:

- `/`
- `apps/web`
- `packages/config`
- `tests`

Exact files likely to be created first:

- `package.json`
- `pnpm-workspace.yaml`
- `turbo.json`
- `tsconfig.base.json`
- `biome.json`
- `vitest.workspace.ts`
- `apps/web/package.json`
- `apps/web/next.config.ts`
- `apps/web/src/app/layout.tsx`
- `apps/web/src/app/page.tsx`
- `packages/config/src/index.ts`

Concrete implementation tasks:

- Define root scripts for `dev`, `build`, `lint`, `test`, `typecheck`, `build:content`, `build:llms`, `build:search`.
- Configure workspace aliases and TypeScript project references only where needed.
- Boot a minimal Next app with App Router and a plain homepage.
- Add basic environment helpers in `packages/config`.
- Set up Vitest and a small testing harness.

Dependencies:

- None.

Deliverables:

- `pnpm install` succeeds.
- `pnpm dev --filter web` runs.
- `pnpm lint`, `pnpm typecheck`, and `pnpm test` run cleanly.

Acceptance criteria:

- A blank but working homepage renders.
- Workspace commands are deterministic and documented.

Risks / common mistakes:

- Adding Docker, ESLint, Storybook, and release tooling at this stage.
- Overcomplicating workspace boundaries before any real code exists.

What NOT to build yet:

- `apps/api`
- `apps/worker`
- `apps/playground`
- `packages/ui` component library
- analytics and monitoring

### Phase 1: Content Contract, Taxonomy, and Seed Corpus

Goal:

- Define exactly how content works and seed the first useful TON corpus.

Why this phase comes now:

- TONSkills is a content product first. The schema drives the app, search, tests, and contributor workflow.

Exact folders involved:

- `content/root`
- `content/skills`
- `content/recipes`
- `content/checklists`
- `content/compare`
- `content/glossary`
- `packages/taxonomy`
- `packages/content-engine/src/schema`

Exact files likely to be created first:

- `content/root/SKILL.md`
- `content/root/ABOUT.md`
- `content/root/STYLE_GUIDE.md`
- `packages/taxonomy/src/skills.ts`
- `packages/taxonomy/src/tags.ts`
- `packages/taxonomy/src/audiences.ts`
- `packages/taxonomy/src/difficulty.ts`
- `packages/taxonomy/src/relationships.ts`
- `packages/content-engine/src/schema/skill.ts`
- `packages/content-engine/src/schema/recipe.ts`
- `packages/content-engine/src/schema/checklist.ts`
- `packages/content-engine/src/schema/compare.ts`
- `packages/content-engine/src/schema/glossary.ts`

Concrete implementation tasks:

- Define required metadata fields for each collection.
- Decide canonical slugs come from directory names or filenames, not free-form metadata.
- Create the first 6 to 8 real skills:
- `why-ton`
- `ton-connect`
- `telegram-mini-apps`
- `wallets`
- `payments`
- `messages`
- `traces`
- `security`
- Create the first 3 recipes:
- `build-a-tma-with-ton-connect`
- `accept-ton-payment`
- `debug-a-failed-message`
- Create the first 3 checklists:
- `ton-connect-integration`
- `payment-flow-review`
- `security-review`
- Create the first 3 compare pages:
- `ton-vs-ethereum`
- `ton-connect-vs-walletconnect-mindset`
- `lite-client-vs-api-provider`
- Create the first 12 glossary terms.

Dependencies:

- Phase 0.

Deliverables:

- Typed schemas.
- Initial content corpus with enough depth to be useful.

Acceptance criteria:

- Every seeded content item has enough substance to stand alone.
- No content type is represented by a single empty example.

Risks / common mistakes:

- Creating 30 shallow skills instead of 8 strong ones.
- Letting metadata fields proliferate too early.
- Using content titles as unstable slugs.

What NOT to build yet:

- Providers catalog
- contributor docs
- search
- template catalog

### Phase 2: Content Engine and Build Pipeline

Goal:

- Turn authored content into validated generated artifacts used by the app.

Why this phase comes now:

- Rendering directly from ad hoc filesystem reads will create drift and duplicated logic.

Exact folders involved:

- `packages/content-engine/src/loaders`
- `packages/content-engine/src/parsers`
- `packages/content-engine/src/transforms`
- `packages/content-engine/src/index.ts`
- `scripts`
- `data/generated`

Exact files likely to be created first:

- `packages/content-engine/src/loaders/load-root.ts`
- `packages/content-engine/src/loaders/load-skills.ts`
- `packages/content-engine/src/loaders/load-collections.ts`
- `packages/content-engine/src/parsers/mdx.ts`
- `packages/content-engine/src/parsers/links.ts`
- `packages/content-engine/src/transforms/build-manifest.ts`
- `packages/content-engine/src/transforms/build-relationships.ts`
- `packages/content-engine/src/index.ts`
- `scripts/build-content.ts`
- `scripts/validate-content.ts`

Concrete implementation tasks:

- Discover content by filesystem convention.
- Validate required files per collection.
- Parse `metadata.json`, MDX, and glossary frontmatter.
- Resolve internal links and glossary macro syntax.
- Derive routes, tags, related content, and asset references.
- Emit:
- `data/generated/content-manifest.json`
- `data/generated/navigation.json`
- `data/generated/relationships.json`
- `data/generated/glossary-index.json`
- `data/generated/tag-index.json`
- `data/generated/llms-manifest.json`

Dependencies:

- Phase 1.

Deliverables:

- A deterministic content build command.

Acceptance criteria:

- `pnpm build:content` succeeds and outputs JSON artifacts.
- `pnpm validate:content` fails on bad links, duplicate slugs, missing files, or invalid metadata.

Risks / common mistakes:

- Mixing rendering concerns into the content engine.
- Emitting too many redundant generated files.
- Hiding validation warnings instead of failing the build.

What NOT to build yet:

- search index
- embeddings
- background worker

### Phase 3: Web App Shell and Static Routing Foundation

Goal:

- Build the human-facing shell that consumes generated content.

Why this phase comes now:

- Once content is modeled and generated, the site can be built on stable data instead of speculative assumptions.

Exact folders involved:

- `apps/web/src/app`
- `apps/web/src/components/layout`
- `apps/web/src/components/marketing`
- `apps/web/src/lib`
- `apps/web/src/styles`
- `apps/web/src/types`

Exact files likely to be created first:

- `apps/web/src/app/layout.tsx`
- `apps/web/src/app/page.tsx`
- `apps/web/src/app/(marketing)/why-ton/page.tsx`
- `apps/web/src/app/(marketing)/for-builders/page.tsx`
- `apps/web/src/app/(marketing)/for-agents/page.tsx`
- `apps/web/src/lib/config.ts`
- `apps/web/src/lib/seo.ts`
- `apps/web/src/lib/mdx.ts`
- `apps/web/src/components/layout/SiteHeader.tsx`
- `apps/web/src/components/layout/SiteFooter.tsx`

Concrete implementation tasks:

- Load generated manifests into the web app.
- Create a root layout, header, footer, and metadata helpers.
- Build a homepage that clearly explains skills, templates, examples, and agent endpoints.
- Build minimal marketing pages that are linked from the homepage.
- Establish the shared content rendering primitives.

Dependencies:

- Phase 2.

Deliverables:

- A static web shell with real navigation and site metadata.

Acceptance criteria:

- Home and marketing pages build from real data or stable static content.
- No page links to an empty route.

Risks / common mistakes:

- Building a complex design system before having real content.
- Using client components for pages that can be server-rendered.

What NOT to build yet:

- search UI
- app API routes
- analytics

### Phase 4: Skill Pages, Raw SKILL.md Endpoints, and LLM Surfaces

Goal:

- Make TONSkills useful to both humans and agents.

Why this phase comes now:

- This is the core differentiation and should exist before secondary features.

Exact folders involved:

- `apps/web/src/app/skill`
- `apps/web/src/components/skill`
- `apps/web/public`
- `scripts`

Exact files likely to be created first:

- `apps/web/src/app/skill/page.tsx`
- `apps/web/src/app/skill/[slug]/page.tsx`
- `apps/web/src/app/skill/[slug]/SKILL.md/route.ts`
- `apps/web/src/components/skill/SkillPage.tsx`
- `apps/web/src/components/skill/SkillMeta.tsx`
- `apps/web/src/components/skill/RawSkillLink.tsx`
- `scripts/build-llms.ts`
- `apps/web/public/llms.txt`
- `apps/web/public/llms-full.txt`

Concrete implementation tasks:

- Build the skill index page from generated manifests.
- Render skill pages with summary, main narrative, raw endpoint link, related recipes, related checklists, related comparisons, and related templates/examples.
- Implement the raw markdown route.
- Generate `llms.txt` and `llms-full.txt`.
- Ensure canonical links between human and raw surfaces.

Dependencies:

- Phase 3.

Deliverables:

- A usable skill directory and skill detail pages.
- Agent-readable raw markdown endpoints.

Acceptance criteria:

- `/skill` lists all seeded skills.
- `/skill/ton-connect` renders real content.
- `/skill/ton-connect/SKILL.md` returns the raw markdown.
- `llms.txt` and `llms-full.txt` are generated from the manifest, not manually maintained.

Risks / common mistakes:

- Treating `SKILL.md` and `index.mdx` as disconnected content.
- Building raw endpoints via duplicated route logic instead of manifest-driven logic.

What NOT to build yet:

- `/api/ask`
- agent chat
- embeddings or semantic retrieval

### Phase 5: Recipes, Checklists, Compare, Glossary, and Navigation

Goal:

- Expand from concepts to workflows and decision support.

Why this phase comes now:

- After skills are solid, users need actionable workflows, anti-footgun checklists, comparisons, and glossary support.

Exact folders involved:

- `apps/web/src/app/recipe`
- `apps/web/src/app/checklist`
- `apps/web/src/app/compare`
- `apps/web/src/app/glossary`
- `apps/web/src/app/tags`
- `apps/web/src/components/mdx`
- `content/recipes`
- `content/checklists`
- `content/compare`
- `content/glossary`

Exact files likely to be created first:

- `apps/web/src/app/recipe/[slug]/page.tsx`
- `apps/web/src/app/checklist/[slug]/page.tsx`
- `apps/web/src/app/compare/[slug]/page.tsx`
- `apps/web/src/app/glossary/page.tsx`
- `apps/web/src/app/tags/[tag]/page.tsx`
- `apps/web/src/components/mdx/ContentRenderer.tsx`
- `apps/web/src/components/mdx/GlossaryLink.tsx`

Concrete implementation tasks:

- Build a generic collection page renderer.
- Render glossary as a single index page with anchors, aliases, and related terms.
- Render tag pages from generated tag indexes.
- Add cross-links from skills to recipes/checklists/compare docs.
- Add breadcrumbs and “next useful thing” navigation.

Dependencies:

- Phase 4.

Deliverables:

- All core content types have real pages.

Acceptance criteria:

- At least 3 real entries exist for recipes, checklists, and compare.
- Glossary links resolve correctly.
- No collection page type exists without real content.

Risks / common mistakes:

- Creating too many parallel landing pages.
- Trying to build a perfect taxonomy browser too early.

What NOT to build yet:

- providers detail system
- changelog data model
- contributors data model

### Phase 6: First Template and Example Wedge

Goal:

- Provide a concrete starting point, not just documentation.

Why this phase comes now:

- A polished starter validates the quality bar of the entire platform.

Exact folders involved:

- `templates/tma-next-ton-connect`
- `examples/minimal-ton-connect`
- `examples/minimal-tma`
- `examples/minimal-wallet-send`
- `apps/web/src/app/(marketing)/templates/page.tsx`
- `apps/web/src/app/(marketing)/examples/page.tsx`

Exact files likely to be created first:

- `templates/tma-next-ton-connect/README.md`
- `templates/tma-next-ton-connect/.env.example`
- `templates/tma-next-ton-connect/package.json`
- `templates/tma-next-ton-connect/public/tonconnect-manifest.json`
- `apps/web/src/app/(marketing)/templates/page.tsx`
- `apps/web/src/app/(marketing)/examples/page.tsx`

Concrete implementation tasks:

- Build one real starter template that runs and demonstrates the TONSkills opinionated path.
- Add three minimal examples with clear scope and zero magic.
- Link skills and recipes to the starter and examples.
- Add template smoke build commands.

Dependencies:

- Phase 5.

Deliverables:

- One production-quality starter.
- Three minimal examples.

Acceptance criteria:

- The starter can be installed and run.
- Every example has a single purpose and a short README.
- The site links to them from relevant skill pages.

Risks / common mistakes:

- Starting five templates at once.
- Using unpublished internal packages inside the first template.

What NOT to build yet:

- `ton-payment-checkout`
- `jetton-payment-checkout`
- wallet and contract starters
- fullstack starter

### Phase 7: Search V1

Goal:

- Make the content corpus discoverable without building a backend.

Why this phase comes now:

- Search only becomes worthwhile after there is enough real content to search across.

Exact folders involved:

- `packages/search`
- `scripts/build-search.ts`
- `data/search-index`
- `apps/web/src/app/search`
- `apps/web/src/components/search`
- `apps/web/src/lib/search.ts`

Exact files likely to be created first:

- `packages/search/src/build-index.ts`
- `packages/search/src/query.ts`
- `packages/search/src/rank.ts`
- `packages/search/src/synonyms.ts`
- `packages/search/src/ton-taxonomy.ts`
- `packages/search/src/index.ts`
- `scripts/build-search.ts`
- `apps/web/src/app/search/page.tsx`
- `apps/web/src/components/search/SearchBox.tsx`
- `apps/web/src/lib/search.ts`

Concrete implementation tasks:

- Build a normalized search document corpus from generated content.
- Serialize a search index and doc store to `data/search-index`.
- Implement a client-side or server-assisted lexical search page.
- Add field weighting for title, type, tags, aliases, headings, and body text.
- Add a small curated synonym map for TON terms.

Dependencies:

- Phase 5.

Deliverables:

- Useful search over the content corpus.

Acceptance criteria:

- Search for `ton connect`, `wallet v5`, and `telegram mini app` returns relevant results in the top few positions.
- Search works without a separate API.

Risks / common mistakes:

- Adding embeddings or a reranker before lexical search is good.
- Indexing the same content twice as separate documents.

What NOT to build yet:

- `apps/api/src/routes/search.ts`
- `apps/worker/src/jobs/build-search-index.ts`
- query analytics driven ranking

### Phase 8: TON and Telegram Shared Packages

Goal:

- Extract only the helper code that has proven reuse.

Why this phase comes now:

- Extraction should follow repeated usage, not precede it.

Exact folders involved:

- `packages/ton`
- `packages/telegram`
- `packages/ui`

Exact files likely to be created first:

- `packages/ton/src/connect/manifest.ts`
- `packages/ton/src/wallet/send.ts`
- `packages/telegram/src/launch-params/parse.ts`
- `packages/telegram/src/mini-app/init.ts`
- `packages/ui/src/index.ts`

Concrete implementation tasks:

- Move only stable helper functions from the first template/examples.
- Keep wrappers thin and close to upstream SDK behavior.
- Leave `packages/ui` as a tiny export surface unless a second consumer exists.

Dependencies:

- Phase 6.

Deliverables:

- Small shared packages used by at least two consumers.

Acceptance criteria:

- Each extracted module has at least two consumers.
- No package becomes a leaky abstraction over fast-moving upstream libraries.

Risks / common mistakes:

- Building a pseudo-SDK.
- Hiding too much of TON Connect or Telegram Mini App behavior.

What NOT to build yet:

- full agent package
- analytics package
- generalized design system

### Phase 9: Contributor and Editorial Workflow

Goal:

- Make the content system safe for future contributors.

Why this phase comes now:

- Contributor workflows should document stable systems, not unstable ones.

Exact folders involved:

- `content/root`
- `docs/editorial`
- `.github/ISSUE_TEMPLATE`
- `.github/PULL_REQUEST_TEMPLATE.md`
- `tests/content`

Exact files likely to be created first:

- `content/root/CONTRIBUTING.md`
- `content/root/STYLE_GUIDE.md`
- `content/root/TAXONOMY.md`
- `docs/editorial/skill-writing-rules.md`
- `docs/editorial/citation-policy.md`
- `docs/editorial/content-review.md`
- `.github/PULL_REQUEST_TEMPLATE.md`

Concrete implementation tasks:

- Document content rules, link syntax, glossary references, and quality bar.
- Add issue templates for new skills, templates, and content fixes.
- Add contributor docs explaining how to validate content locally.

Dependencies:

- Phases 1 through 7.

Deliverables:

- A contributor can add content without asking how the system works.

Acceptance criteria:

- A new skill can be authored by following docs and passing validation.

Risks / common mistakes:

- Freezing the workflow too early.
- Writing contributor docs that are aspirational instead of accurate.

What NOT to build yet:

- advanced governance
- content approval dashboards

### Phase 10: CI, Preview Deploys, and Release Hardening

Goal:

- Make every merge safe and every preview reliable.

Why this phase comes now:

- Hardening matters once the product surface is real and worth protecting.

Exact folders involved:

- `.github/workflows`
- `infra/vercel`
- `docs/architecture`

Exact files likely to be created first:

- `.github/workflows/ci.yml`
- `.github/workflows/content.yml`
- `.github/workflows/deploy.yml`
- `infra/vercel/project.json`
- `infra/vercel/preview-env.md`
- `docs/architecture/deployment.md`

Concrete implementation tasks:

- Add CI for install, lint, typecheck, content validation, tests, and build.
- Add preview deployments for pull requests.
- Add production deploy on main.
- Document environment variables and preview behavior.

Dependencies:

- Phases 0 through 9.

Deliverables:

- Reliable previews and a safe deploy path.

Acceptance criteria:

- A PR cannot merge with broken content or broken routes.
- Main deploys automatically after checks pass.

Risks / common mistakes:

- Duplicating workflows in `.github/workflows` and `infra/ci/github-actions`.
- Shipping release automation before there is a stable release process.

What NOT to build yet:

- Docker images
- release-please
- uptime alerts
- custom monitoring stack

### Phase 11: Optional API, Worker, and Playground Rollout

Goal:

- Add additional apps only in response to real product pressure.

Why this phase comes now:

- None of these apps are required to make TONSkills useful in the first public release.

Exact folders involved:

- `apps/api`
- `apps/worker`
- `apps/playground`
- `packages/agent`
- `packages/analytics`

Exact files likely to be created first:

- `apps/api/src/server.ts`
- `apps/api/src/routes/feedback.ts`
- `apps/worker/src/index.ts`
- `apps/playground/src/app/page.tsx`

Concrete implementation tasks:

- Add an API only if Next route handlers become limiting.
- Add a worker only if content or search generation becomes too slow or scheduled.
- Add a playground only if live demos measurably improve conversion.

Dependencies:

- Post-launch evidence, not just architecture preference.

Deliverables:

- Only the additional service that is justified by actual need.

Acceptance criteria:

- Each added app solves a measured bottleneck or product problem.

Risks / common mistakes:

- Building services to justify scaffolding.
- Splitting logic between Next route handlers and a separate backend without a clear boundary.

What NOT to build yet:

- microservice decomposition
- generic agent platform

## 3. MVP DEFINITION

### True MVP

The MVP is:

- a static-first website with real TON content
- raw `SKILL.md` endpoints
- one excellent starter template
- a small set of examples
- lexical search
- content validation and CI

### App Pages That Must Exist in MVP

- `/`
- `/(marketing)/why-ton`
- `/(marketing)/for-builders`
- `/(marketing)/for-agents`
- `/(marketing)/templates`
- `/(marketing)/examples`
- `/skill`
- `/skill/[slug]`
- `/skill/[slug]/SKILL.md`
- `/recipe/[slug]`
- `/checklist/[slug]`
- `/compare/[slug]`
- `/glossary`
- `/search`
- `/privacy`
- `/terms`

Pages that can wait:

- `/(marketing)/roadmap`
- `/tags/[tag]`
- `/providers`
- `/changelog`
- `/contributors`

### Content Types That Must Exist in MVP

- `content/root` docs
- 6 to 8 skills
- 3 recipes
- 3 checklists
- 3 compare pages
- 12 glossary terms

### Packages That Must Work in MVP

- `packages/config`
- `packages/taxonomy`
- `packages/content-engine`
- `packages/search`

Packages that can be minimal or empty:

- `packages/ui`
- `packages/ton`
- `packages/telegram`
- `packages/agent`
- `packages/analytics`
- `packages/eslint-config`

### Scripts Required for MVP

- `scripts/bootstrap.ts`
- `scripts/build-content.ts`
- `scripts/validate-content.ts`
- `scripts/build-llms.ts`
- `scripts/build-search.ts`
- `scripts/build-sitemap.ts`

Scripts that can remain placeholder or no-op:

- `scripts/generate-skill-router.ts`
- `scripts/check-external-links.ts`
- `scripts/check-citations.ts`
- `scripts/sync-providers.ts`
- `scripts/generate-og-images.ts`
- `scripts/release.ts`
- `scripts/seed-dev-db.ts`

### Tests Required for MVP

- `tests/content/skill-schema.test.ts`
- `tests/content/link-integrity.test.ts`
- `tests/content/duplicate-slugs.test.ts`
- `tests/content/glossary-links.test.ts`
- `tests/integration/skill-routing.test.ts`
- `tests/integration/llms-output.test.ts`
- `tests/integration/search.test.ts`
- `tests/e2e/homepage.spec.ts`
- `tests/e2e/skill-page.spec.ts`
- `tests/e2e/search.spec.ts`

Tests that can wait:

- `tests/content/prompt-files.test.ts`
- `tests/integration/tonconnect-manifest.test.ts`
- `tests/integration/api.test.ts`
- `tests/e2e/tma-flow.spec.ts`
- `tests/e2e/playground.spec.ts`
- `apps/web/tests/accessibility/*`

### Templates Required for MVP

- `templates/tma-next-ton-connect`

Templates that should not exist yet as real implementations:

- `templates/tma-next-telegram-ui`
- `templates/ton-payment-checkout`
- `templates/jetton-payment-checkout`
- `templates/wallet-v5-starter`
- `templates/highload-wallet-v3-starter`
- `templates/contract-blueprint-tolk`
- `templates/contract-blueprint-tact`
- `templates/sandbox-test-suite`
- `templates/agentic-wallet-starter`
- `templates/mcp-ton-agent-starter`
- `templates/fullstack-ton-app`

### Parts That Can Be Fake or Stubbed

- `apps/api`
- `apps/worker`
- `apps/playground`
- `apps/web/src/app/api/*`
- `packages/ui`
- `packages/ton`
- `packages/telegram`
- `packages/agent`
- `packages/analytics`
- `content/providers`

### Parts That Should Not Exist Yet as Real Product

- embeddings
- reranking
- feedback analytics dashboards
- live playground demos
- contributor pages
- large provider database

### Version Scope

MVP:

- core site
- core content types
- raw skill endpoints
- llms files
- one polished starter
- three minimal examples
- search v1
- validation and CI

V1:

- tags pages
- providers landing page
- more skills and recipes
- first thin `packages/ton` and `packages/telegram` helpers
- template smoke tests
- preview deployments and deploy docs

V1.1:

- `api/feedback`
- changelog page
- contributors docs and improved onboarding
- scheduled index rebuilds if needed
- first monitoring integration

Later:

- `apps/api`
- `apps/worker`
- `apps/playground`
- `/api/ask`
- embeddings and reranking
- richer agent tooling
- more template catalog

## 4. FIRST 30 IMPLEMENTATION TASKS

1. Define root workspace scripts and package manager behavior.
Purpose: establish one command path for dev, build, lint, test, and content generation.
Files/folders touched: `/package.json`, `/pnpm-workspace.yaml`, `/turbo.json`.
Dependency on previous tasks: none.
Definition of done: workspace commands resolve and run without missing script errors.

2. Configure shared TypeScript, formatting, and testing foundation.
Purpose: prevent config churn while real code starts.
Files/folders touched: `/tsconfig.base.json`, `/biome.json`, `/prettier.config.mjs`, `/vitest.workspace.ts`.
Dependency on previous tasks: task 1.
Definition of done: `typecheck`, `lint`, and Vitest bootstrap execute cleanly.

3. Boot a minimal Next app in `apps/web`.
Purpose: create the runtime surface that later phases will fill with real content.
Files/folders touched: `apps/web/package.json`, `apps/web/next.config.ts`, `apps/web/src/app/layout.tsx`, `apps/web/src/app/page.tsx`.
Dependency on previous tasks: task 2.
Definition of done: homepage renders locally.

4. Create `packages/config` with site constants and env helpers.
Purpose: avoid config literals spreading through app and scripts.
Files/folders touched: `packages/config/package.json`, `packages/config/src/env.ts`, `packages/config/src/site.ts`, `packages/config/src/features.ts`, `packages/config/src/index.ts`.
Dependency on previous tasks: task 3.
Definition of done: web app imports config package successfully.

5. Define taxonomy constants.
Purpose: centralize tags, audiences, difficulties, and content relationships.
Files/folders touched: `packages/taxonomy/package.json`, `packages/taxonomy/src/skills.ts`, `packages/taxonomy/src/tags.ts`, `packages/taxonomy/src/audiences.ts`, `packages/taxonomy/src/difficulty.ts`, `packages/taxonomy/src/relationships.ts`.
Dependency on previous tasks: task 4.
Definition of done: taxonomy exports are typed and imported by schema code.

6. Write `content/root/SKILL.md` and root documentation stubs.
Purpose: define the platform voice and content authoring rules before scale.
Files/folders touched: `content/root/SKILL.md`, `content/root/ABOUT.md`, `content/root/CONTRIBUTING.md`, `content/root/STYLE_GUIDE.md`, `content/root/TAXONOMY.md`, `content/root/ROADMAP.md`.
Dependency on previous tasks: task 5.
Definition of done: root docs explain platform purpose and writing rules.

7. Define content schemas in `packages/content-engine`.
Purpose: make validation real before more content is written.
Files/folders touched: `packages/content-engine/src/schema/*`.
Dependency on previous tasks: task 5.
Definition of done: schemas exist for skills, recipes, checklists, compare docs, and glossary terms.

8. Seed metadata for the first core skills.
Purpose: define the initial catalog.
Files/folders touched: `content/skills/why-ton/*`, `content/skills/ton-connect/*`, `content/skills/telegram-mini-apps/*`, `content/skills/wallets/*`, `content/skills/payments/*`, `content/skills/messages/*`.
Dependency on previous tasks: task 7.
Definition of done: each skill has valid `metadata.json`.

9. Write the first core `SKILL.md` files.
Purpose: create raw agent-readable guidance for each core skill.
Files/folders touched: `content/skills/*/SKILL.md`.
Dependency on previous tasks: task 8.
Definition of done: each seeded skill has raw markdown content that is genuinely useful.

10. Write the first core `index.mdx` files.
Purpose: create human-facing skill pages.
Files/folders touched: `content/skills/*/index.mdx`.
Dependency on previous tasks: task 9.
Definition of done: each seeded skill has a renderable MDX page.

11. Add the first checklist documents.
Purpose: deliver anti-footgun workflow content.
Files/folders touched: `content/checklists/ton-connect-integration/*`, `content/checklists/payment-flow-review/*`, `content/checklists/security-review/*`.
Dependency on previous tasks: task 10.
Definition of done: three real checklists exist with metadata and content.

12. Add the first recipes.
Purpose: deliver task-oriented guidance, not just conceptual docs.
Files/folders touched: `content/recipes/build-a-tma-with-ton-connect/*`, `content/recipes/accept-ton-payment/*`, `content/recipes/debug-a-failed-message/*`.
Dependency on previous tasks: task 10.
Definition of done: three real recipes exist with metadata and content.

13. Add the first comparison pages.
Purpose: help users make TON-specific architecture decisions quickly.
Files/folders touched: `content/compare/ton-vs-ethereum/*`, `content/compare/ton-connect-vs-walletconnect-mindset/*`, `content/compare/lite-client-vs-api-provider/*`.
Dependency on previous tasks: task 10.
Definition of done: three real compare entries exist.

14. Add the first glossary terms.
Purpose: support onboarding and glossary link resolution.
Files/folders touched: `content/glossary/*.mdx`.
Dependency on previous tasks: task 10.
Definition of done: at least 12 glossary files exist with valid metadata/frontmatter.

15. Implement filesystem discovery loaders.
Purpose: make content collection traversal deterministic.
Files/folders touched: `packages/content-engine/src/loaders/*`.
Dependency on previous tasks: task 14.
Definition of done: loaders can enumerate all current content items.

16. Implement metadata and file validation.
Purpose: fail fast on missing required files or invalid metadata.
Files/folders touched: `packages/content-engine/src/schema/*`, `packages/content-engine/src/loaders/*`, `packages/content-engine/src/index.ts`.
Dependency on previous tasks: task 15.
Definition of done: invalid content produces actionable validation errors.

17. Implement slug derivation and duplicate detection.
Purpose: make routing stable and safe.
Files/folders touched: `packages/content-engine/src/transforms/*`.
Dependency on previous tasks: task 16.
Definition of done: duplicate slugs or route collisions fail the build.

18. Implement content relationships and tag indexing.
Purpose: power related links, tags, and navigation.
Files/folders touched: `packages/content-engine/src/transforms/*`.
Dependency on previous tasks: task 17.
Definition of done: generated relationship and tag structures exist.

19. Implement `scripts/build-content.ts`.
Purpose: create build artifacts consumed by the web app.
Files/folders touched: `scripts/build-content.ts`, `data/generated/*`.
Dependency on previous tasks: task 18.
Definition of done: running the script writes all required manifests.

20. Implement `scripts/validate-content.ts`.
Purpose: expose validation as a standalone CI gate.
Files/folders touched: `scripts/validate-content.ts`.
Dependency on previous tasks: task 19.
Definition of done: validation script exits non-zero on bad content.

21. Build the web layout, homepage, and marketing shell.
Purpose: create a coherent entrypoint into the product.
Files/folders touched: `apps/web/src/app/layout.tsx`, `apps/web/src/app/page.tsx`, `apps/web/src/app/(marketing)/*`, `apps/web/src/components/layout/*`.
Dependency on previous tasks: task 19.
Definition of done: site nav and home pages render with real content references.

22. Implement `/skill` and `/skill/[slug]`.
Purpose: render the core product surface.
Files/folders touched: `apps/web/src/app/skill/page.tsx`, `apps/web/src/app/skill/[slug]/page.tsx`, `apps/web/src/components/skill/*`.
Dependency on previous tasks: task 21.
Definition of done: seeded skills render statically from generated data.

23. Implement raw `SKILL.md` routes.
Purpose: make the platform agent-friendly in a real way.
Files/folders touched: `apps/web/src/app/skill/[slug]/SKILL.md/route.ts`.
Dependency on previous tasks: task 22.
Definition of done: each seeded skill exposes raw markdown over HTTP.

24. Implement `scripts/build-llms.ts` and public LLM files.
Purpose: provide a machine-readable catalog.
Files/folders touched: `scripts/build-llms.ts`, `apps/web/public/llms.txt`, `apps/web/public/llms-full.txt`.
Dependency on previous tasks: task 23.
Definition of done: generated llms files include all shipped skill endpoints.

25. Implement generic rendering for recipes, checklists, compare, and glossary.
Purpose: finish the core information architecture.
Files/folders touched: `apps/web/src/app/recipe/[slug]/page.tsx`, `apps/web/src/app/checklist/[slug]/page.tsx`, `apps/web/src/app/compare/[slug]/page.tsx`, `apps/web/src/app/glossary/page.tsx`, `apps/web/src/components/mdx/*`.
Dependency on previous tasks: task 24.
Definition of done: all core content types render from the manifest.

26. Add related navigation and tag pages.
Purpose: connect the site into workflows instead of isolated documents.
Files/folders touched: `apps/web/src/app/tags/[tag]/page.tsx`, content renderer components, generated tag indexes.
Dependency on previous tasks: task 25.
Definition of done: users can follow related tags and documents.

27. Build the first polished starter template.
Purpose: give users a working TON-native starting point.
Files/folders touched: `templates/tma-next-ton-connect/*`.
Dependency on previous tasks: task 25.
Definition of done: template installs, runs, and is linked from the site.

28. Add three minimal examples.
Purpose: provide focused references for narrow use cases.
Files/folders touched: `examples/minimal-ton-connect/*`, `examples/minimal-tma/*`, `examples/minimal-wallet-send/*`.
Dependency on previous tasks: task 27.
Definition of done: each example has a single purpose and can be built or read clearly.

29. Implement search index build and `/search`.
Purpose: make the corpus discoverable.
Files/folders touched: `packages/search/*`, `scripts/build-search.ts`, `data/search-index/*`, `apps/web/src/app/search/page.tsx`, `apps/web/src/components/search/*`.
Dependency on previous tasks: task 26.
Definition of done: search returns relevant results from current content.

30. Add MVP tests and CI gates.
Purpose: protect the launch surface from regressions.
Files/folders touched: `tests/content/*`, `tests/integration/*`, `tests/e2e/*`, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`.
Dependency on previous tasks: task 29.
Definition of done: PRs fail on broken content, broken routes, failed build, or search regressions.

## 5. FIRST FILES TO IMPLEMENT

1. `package.json`
Why it exists: defines workspace commands and dependency policy.
What it should contain: root scripts, package manager version, dev dependencies for tooling.
Type: real implementation.

2. `pnpm-workspace.yaml`
Why it exists: declares workspace boundaries.
What it should contain: `apps/*`, `packages/*`, `templates/*`, `examples/*`.
Type: real implementation.

3. `turbo.json`
Why it exists: orchestrates build, test, and generation tasks.
What it should contain: pipelines for `build:content`, `build:llms`, `build:search`, `build`, `test`, `lint`, `typecheck`.
Type: real implementation.

4. `tsconfig.base.json`
Why it exists: keeps TS settings consistent.
What it should contain: base compiler options and path aliases for packages.
Type: real implementation.

5. `biome.json`
Why it exists: provides a single early lint/format path.
What it should contain: Biome config with sane defaults.
Type: real implementation.

6. `vitest.workspace.ts`
Why it exists: centralizes workspace test discovery.
What it should contain: project globs and common test setup.
Type: real implementation.

7. `apps/web/package.json`
Why it exists: defines the main product app.
What it should contain: Next scripts and direct app deps only.
Type: real implementation.

8. `apps/web/src/app/layout.tsx`
Why it exists: establishes the root app shell.
What it should contain: metadata, header/footer composition, providers only if necessary.
Type: real implementation.

9. `apps/web/src/app/page.tsx`
Why it exists: homepage.
What it should contain: clear value prop, links to skills, templates, examples, and agent surfaces.
Type: real implementation.

10. `packages/config/src/site.ts`
Why it exists: central source for site name, base URL, repo URL, and feature flags.
What it should contain: exported constants and helper functions.
Type: real implementation.

11. `content/root/SKILL.md`
Why it exists: the root machine-readable entrypoint for the platform.
What it should contain: what TONSkills is, how to navigate it, collection overview, rules for agents.
Type: real implementation.

12. `packages/taxonomy/src/tags.ts`
Why it exists: prevents tag sprawl and naming drift.
What it should contain: canonical tags, labels, and maybe aliases.
Type: real implementation.

13. `packages/content-engine/src/schema/skill.ts`
Why it exists: validates the most important content type first.
What it should contain: Zod schema or equivalent for skill metadata and optional sections.
Type: real implementation.

14. `packages/content-engine/src/schema/collection.ts`
Why it exists: shared schema primitives across collection types.
What it should contain: common fields like title, summary, tags, audience, difficulty, status, related refs.
Type: real implementation.

15. `packages/content-engine/src/loaders/load-skills.ts`
Why it exists: loads the flagship collection.
What it should contain: directory discovery, required file checks, metadata parsing, raw and MDX paths.
Type: real implementation.

16. `packages/content-engine/src/parsers/mdx.ts`
Why it exists: normalizes MDX parsing logic.
What it should contain: compile or parse helpers, excerpt extraction, heading extraction, link collection.
Type: real implementation.

17. `packages/content-engine/src/parsers/links.ts`
Why it exists: internal link and glossary token validation.
What it should contain: parsing for internal links and `[[glossary-term]]` style references.
Type: real implementation.

18. `packages/content-engine/src/transforms/build-manifest.ts`
Why it exists: emits the app-facing generated manifest.
What it should contain: normalized route objects for skills, recipes, checklists, compare, glossary, tags, and llms.
Type: real implementation.

19. `scripts/build-content.ts`
Why it exists: drives the core content build.
What it should contain: calls into `packages/content-engine`, writes deterministic JSON outputs.
Type: real implementation.

20. `scripts/validate-content.ts`
Why it exists: creates a dedicated validation gate for CI and contributors.
What it should contain: schema validation, link validation, duplicate slug detection, asset existence checks.
Type: real implementation.

21. `apps/web/src/app/skill/page.tsx`
Why it exists: index of all skills.
What it should contain: grouped listing, filtering later, links to raw endpoints.
Type: real implementation.

22. `apps/web/src/app/skill/[slug]/page.tsx`
Why it exists: human-readable skill page.
What it should contain: metadata header, MDX content, related content, template/example links, raw markdown link.
Type: real implementation.

23. `apps/web/src/app/skill/[slug]/SKILL.md/route.ts`
Why it exists: raw machine-readable skill endpoint.
What it should contain: manifest lookup, file read, `text/markdown` response, cache headers.
Type: real implementation.

24. `scripts/build-llms.ts`
Why it exists: generates `llms.txt` and `llms-full.txt`.
What it should contain: manifest-to-text exporters, stable ordering, raw endpoint URLs.
Type: real implementation.

25. `data/generated/content-manifest.json`
Why it exists: canonical generated dataset for the site.
What it should contain: route-safe normalized content entries.
Type: generated artifact, not hand-edited.

26. `data/generated/relationships.json`
Why it exists: powers related links and “next useful thing” navigation.
What it should contain: explicit and derived content edges.
Type: generated artifact, not hand-edited.

27. `packages/search/src/build-index.ts`
Why it exists: builds search from the generated manifest.
What it should contain: corpus normalization and serialized index generation.
Type: real implementation, but only after enough content exists.

28. `apps/web/src/app/search/page.tsx`
Why it exists: search entrypoint.
What it should contain: search box, result list, empty state, result type badges.
Type: real implementation after Phase 7.

29. `tests/content/skill-schema.test.ts`
Why it exists: locks the schema and the first content set.
What it should contain: positive and negative cases for skill content.
Type: real implementation.

30. `tests/integration/skill-routing.test.ts`
Why it exists: prevents route drift between generated manifest and Next routes.
What it should contain: route params generation and page lookup assertions.
Type: real implementation.

## 6. CONTENT SYSTEM PLAN

### Content Source of Truth

Skills:

- Required:
- `metadata.json`
- `SKILL.md`
- `index.mdx`
- Optional:
- `checklist.mdx`
- `prompts/`
- `examples/`
- `assets/`

Recipes, checklists, and compare entries:

- Use directory-based content with:
- `metadata.json`
- `index.mdx`
- Optional `assets/`

Glossary:

- One `.mdx` file per term in `content/glossary`.
- Use frontmatter or exported metadata because glossary is file-based, not directory-based.

Root docs:

- Plain markdown files in `content/root`.

### Metadata Model

Skill `metadata.json` should include:

- `title`
- `summary`
- `audience`
- `difficulty`
- `tags`
- `status`
- `prerequisites`
- `relatedSkills`
- `relatedRecipes`
- `relatedChecklists`
- `relatedCompare`
- `templateRefs`
- `exampleRefs`
- `lastReviewed`

Recipe/checklist/compare metadata should include:

- `title`
- `summary`
- `tags`
- `relatedSkills`
- `difficulty`
- `status`

Glossary frontmatter should include:

- `term`
- `summary`
- `aliases`
- `relatedTerms`

### Slug and Routing Rules

- Folder name or file name is the canonical slug.
- Do not let authors invent a second slug in metadata.
- If metadata includes a `slug` field later, it must equal the filesystem slug or validation fails.
- Route derivation:
- `content/skills/<slug>` -> `/skill/<slug>`
- `content/recipes/<slug>` -> `/recipe/<slug>`
- `content/checklists/<slug>` -> `/checklist/<slug>`
- `content/compare/<slug>` -> `/compare/<slug>`
- `content/glossary/<slug>.mdx` -> `/glossary#<slug>`

### Validation Rules

Validation must fail the build on:

- missing required files
- invalid metadata
- unknown tags
- unknown audience or difficulty values
- duplicate slugs across a collection
- route collisions across collections
- broken internal links
- missing glossary references
- missing asset files referenced by content
- references to templates/examples that do not exist

Validation can warn, but not fail, on:

- missing optional checklist or prompts
- sparse related content if a page is otherwise complete

### How `SKILL.md`, `index.mdx`, `checklist.mdx`, Prompts, Examples, and Assets Should Work

`SKILL.md`:

- machine-readable, concise, operational guidance
- raw served to agents
- should not be a copy-paste of the human page
- should stay aligned to the same conceptual content as `index.mdx`

`index.mdx`:

- human-oriented page with explanation, context, tables, examples, and links

`checklist.mdx` inside skill:

- optional skill-specific anti-footgun checklist
- do not use this if a standalone checklist entry is already the better abstraction

`prompts/`:

- raw prompt files for copy-paste
- indexed by manifest
- not promoted to full pages initially

`examples/` within skill:

- small snippets or references that support the skill
- do not confuse with repo-wide `examples/`

`assets/`:

- referenced explicitly by content, not auto-included
- copied to a public path only if actually referenced
- safe to leave empty for most skills initially

### Generated Indexes to Produce

Generate these first:

- `data/generated/content-manifest.json`
- `data/generated/navigation.json`
- `data/generated/relationships.json`
- `data/generated/glossary-index.json`
- `data/generated/tag-index.json`
- `data/generated/llms-manifest.json`

Generate these later:

- `data/generated/template-index.json`
- `data/generated/example-index.json`
- `data/generated/providers-index.json`

### `llms.txt` and `llms-full.txt`

`llms.txt` should contain:

- project description
- top collections
- canonical URLs for core skill pages
- direct raw `SKILL.md` URLs

`llms-full.txt` should contain:

- everything in `llms.txt`
- one-line summaries for each skill, recipe, checklist, and compare page
- route URLs and raw skill URLs

Generation flow:

- `build-content` produces `llms-manifest.json`
- `build-llms` converts it to public text files

### Content Relationships

Use a mixed model:

- explicit relationships from metadata are the source of truth
- derived relationships from shared tags are only fallback suggestions

Relationship types to model first:

- prerequisite
- related skill
- related recipe
- related checklist
- related compare
- related glossary term
- template reference
- example reference

### Glossary Linking

Do not auto-link terms via regex in v1.

Use explicit syntax such as:

- `[[cell]]`
- `[[internal-message|internal message]]`

The content engine should:

- validate the glossary target exists
- convert the syntax to `/glossary#slug`
- fail on missing targets

This is safer than trying to guess meaning from natural language.

### Broken Links and Duplicate Slugs

Broken links:

- collect links from MDX AST and glossary syntax
- validate against generated route manifest and glossary index

Duplicate slugs:

- detect within each collection
- detect cross-collection route collisions if route prefixes ever overlap

## 7. WEB APP PLAN

### Routing Order

Build routes in this order:

1. `layout.tsx`
2. homepage `page.tsx`
3. marketing pages
4. `/skill`
5. `/skill/[slug]`
6. `/skill/[slug]/SKILL.md`
7. `/recipe/[slug]`
8. `/checklist/[slug]`
9. `/compare/[slug]`
10. `/glossary`
11. `/search`
12. `/tags/[tag]`
13. `/privacy`
14. `/terms`
15. everything else later

### Shared Layouts

Root layout should provide:

- site metadata
- header
- footer
- global styles
- optional top-level nav

Avoid:

- global client providers unless needed
- complex state management

### Skill Page Rendering

Each skill page should render:

- title
- summary
- tags and difficulty
- main MDX body
- raw `SKILL.md` link
- related recipes
- related checklists
- related compare docs
- template/example references
- last reviewed date

### Recipe, Checklist, Compare, and Glossary Rendering

Use one generic content renderer and type-specific wrappers.

This avoids:

- four parallel rendering systems
- four places to fix layout bugs

Glossary page should:

- render alphabetically
- support direct anchors
- support alias search later

### Search Page Implementation

Search page should:

- use a client component for the search box and result list
- load the prebuilt index and doc store
- support `?q=` URL state
- show result type badges
- show short excerpts and related tags

Do not build:

- live API search
- semantic search
- saved searches

### SEO Setup

Implement:

- `generateMetadata` per route
- canonical URLs
- Open Graph title/description
- `robots.txt`
- `sitemap.xml`
- `llms.txt`
- `llms-full.txt`

Delay:

- OG image generation automation
- JSON-LD beyond the basics

### Static Generation vs Dynamic Rendering

Use static generation for:

- homepage
- marketing pages
- skill pages
- recipe pages
- checklist pages
- compare pages
- glossary page
- search shell

Use dynamic route handling only for:

- raw `SKILL.md` route if it reads the file on demand

Reason:

- this repo is content-first and build-time generation is enough early
- static pages are faster, cheaper, and simpler to validate

### Raw Markdown Endpoints

Implementation plan:

- route handler resolves slug
- route handler looks up manifest entry
- route handler reads `SKILL.md`
- route handler returns `text/markdown; charset=utf-8`
- add caching headers

Do not:

- implement a full content API for this
- duplicate markdown in generated JSON if it bloats the bundle

### Server Components vs Client Components

Server components:

- all content pages
- layout
- metadata generation
- collection pages

Client components:

- search input and results
- optional copy buttons
- optional table-of-contents scrolling
- anything interactive in templates/examples listings

### What Can Be Mocked Initially

- providers page
- contributors page
- changelog page
- analytics route
- feedback route
- preview route

If a page is mocked, do not link to it from core navigation.

## 8. PACKAGE IMPLEMENTATION ORDER

### Exact Order

1. `packages/config`
2. `packages/taxonomy`
3. `packages/content-engine`
4. `packages/search`
5. `packages/ton`
6. `packages/telegram`
7. `packages/ui`
8. `packages/agent`
9. `packages/analytics`
10. `packages/eslint-config`

### Judgment by Package

`ui`

- Essential now: no.
- Early-stage approach: keep most UI inside `apps/web/src/components`.
- When to implement: only when a second consumer appears.
- Early state: minimal `index.ts` or a few primitives at most.

`content-engine`

- Essential now: yes.
- This is core product plumbing.
- Must be implemented before significant web rendering or search.

`search`

- Essential now: not before core content exists.
- Must exist before first public launch if the corpus is already substantial.
- Build it after the first wave of content and pages is stable.

`taxonomy`

- Essential now: yes.
- Prevents content drift and inconsistent tags.

`ton`

- Essential now: no.
- Keep code inside template/example first.
- Extract only stable helpers after real duplication.

`telegram`

- Essential now: no.
- Same rule as `ton`.

`agent`

- Essential now: no.
- Raw `SKILL.md` endpoints and `llms.txt` are enough to satisfy the agent-friendly promise initially.

`analytics`

- Essential now: no.
- Do not build abstractions before an actual analytics choice exists.

`config`

- Essential now: yes.
- Keep it tiny and boring.

`eslint-config`

- Essential now: no.
- Biome already covers early linting and formatting.
- Leave this package empty or minimal until a real ESLint need appears.

### Logical Early Merges

It is acceptable early to:

- keep shared UI in `apps/web/src/components`
- keep TON and Telegram helper code inside the first template/example
- postpone package extraction until there are two real consumers

This does not violate the fixed repo structure. It prevents dead abstraction.

## 9. SEARCH PLAN

### First Version of Search

Search V1 should be:

- lexical
- build-time generated
- static-first
- app-local UI over a prebuilt index

No backend. No vector DB. No embeddings.

### Indexing Approach

Source data:

- `data/generated/content-manifest.json`
- extracted headings and excerpts
- tags and aliases
- glossary aliases

Search document shape:

- `id`
- `type`
- `slug`
- `title`
- `summary`
- `headings`
- `tags`
- `aliases`
- `bodyText`
- `relatedSlugs`

### Data Sources to Include

Include:

- skills
- recipes
- checklists
- compare pages
- glossary terms
- later templates and examples

Do not index raw `SKILL.md` as a separate result type in v1.
Instead, merge its useful keywords into the skill document.

### Generated Files

- `data/search-index/index.json`
- `data/search-index/documents.json`
- `data/search-index/synonyms.json`

### UI Behavior

- Search page uses `?q=`.
- Query runs client-side over the prebuilt index.
- Results show:
- title
- type badge
- summary
- top matching tags
- URL

Optional later:

- keyboard shortcuts
- grouped results by type
- search suggestions

### Ranking

Weight order:

1. exact title match
2. alias match
3. tag match
4. heading match
5. summary match
6. body match

Boost:

- skills slightly above glossary
- templates/examples later when they exist and are high-confidence

Use:

- curated synonym expansion in `synonyms.ts`
- TON taxonomy expansion in `ton-taxonomy.ts`

### When Not to Introduce Embeddings or Reranking

Do not introduce them:

- before 200+ docs
- before query logs exist
- before you can name real lexical failures
- before the static search is already fast and reliable

### Ownership by App

`packages/search`:

- index building
- normalization
- ranking logic

`apps/web`:

- search UI
- loading the built index
- displaying results

`apps/api`:

- nothing in v1
- later only if query logs, personalized results, or reranking justify it

`apps/worker`:

- nothing in v1
- later only if search build becomes too slow for normal site builds

## 10. TEMPLATES AND EXAMPLES PLAN

### First Starter to Build

Build first:

- `templates/tma-next-ton-connect`

Why:

- strongest product wedge
- combines TON-native and Telegram Mini App-native positioning
- useful to both builders and agent consumers

### Quality Bar for the First Starter

The first starter must:

- install cleanly
- run locally with clear commands
- include `.env.example`
- include a valid `tonconnect-manifest.json`
- clearly document Telegram and TON Connect setup
- include one useful happy-path flow
- not depend on unpublished internal packages
- have at least a smoke build test

### Which Templates Should Wait

Wait until the first starter is polished:

- `tma-next-telegram-ui`
- `ton-payment-checkout`
- `jetton-payment-checkout`
- `wallet-v5-starter`
- `highload-wallet-v3-starter`
- `contract-blueprint-tolk`
- `contract-blueprint-tact`
- `sandbox-test-suite`
- `agentic-wallet-starter`
- `mcp-ton-agent-starter`
- `fullstack-ton-app`

### Versioning and Testing

Versioning:

- tie templates to repo tags initially
- do not independently publish template packages yet

Testing:

- smoke install
- smoke build
- minimal lint

### Example Rollout

Necessary early examples:

- `minimal-ton-connect`
- `minimal-tma`
- `minimal-wallet-send`

Nice later examples:

- `minimal-jetton-transfer`
- `minimal-contract-call`
- `minimal-sandbox-test`
- `minimal-trace-debug`
- `minimal-analytics`

### Bar for Examples

Each example should:

- demonstrate one thing only
- have a short README
- avoid hidden dependencies
- be safe to copy into a real codebase

## 11. TESTING PLAN

### Phase-by-Phase Testing Strategy

Early phase:

- unit tests for schemas and loader logic
- content validation tests

Middle phase:

- integration tests for routing and llms output
- e2e smoke for homepage and skill pages

Later phase:

- search integration
- template smoke tests
- accessibility smoke tests
- optional API tests

### Unit Tests

Must exist early:

- schema validation
- loader normalization
- slug derivation
- relationship resolution

### Content Validation Tests

Must exist early:

- duplicate slugs
- broken internal links
- missing glossary targets
- invalid tags and metadata

### Routing Tests

Must exist before launch:

- generated params for skill routes
- route lookup for recipes/checklists/compare
- raw `SKILL.md` route resolution

### Integration Tests

Must exist before launch:

- `llms-output.test.ts`
- `search.test.ts`
- `skill-routing.test.ts`

### E2E Tests

Must exist before launch:

- homepage smoke
- skill page smoke
- search smoke

Can wait:

- TMA flow end-to-end
- playground flow

### Accessibility Tests

Must exist before or just after launch:

- homepage
- skill page
- search page

Do not build a massive accessibility matrix early. Start with smoke coverage.

### Template Tests

Must exist for the first starter:

- install
- build
- manifest validation

### CI Gates

PR gates:

- install
- lint
- typecheck
- validate content
- unit tests
- integration tests
- web build

Later or nightly:

- full Playwright
- external link checking
- template matrix

## 12. DEVOPS / CI / RELEASE PLAN

### Local Dev Flow

Preferred flow:

1. `pnpm install`
2. `pnpm build:content`
3. `pnpm build:llms`
4. `pnpm dev --filter web`

Later convenience:

- `pnpm dev` can run content watch plus Next dev together

### Build Pipeline

Strict order:

1. validate content
2. build content
3. build llms files
4. build search index
5. run Next build

### Content Validation Pipeline

Run on every PR:

- schema validation
- duplicate slug detection
- link integrity
- glossary target validation
- build content

### Preview Deployments

Use Vercel first.

Reason:

- simplest fit for a static-first Next app
- low operational burden

### Production Deployment

Deploy `apps/web` to Vercel.

Do not add:

- separate API deployment
- Docker
- worker queues

until there is real need.

### Release Strategy

Use continuous deployment to main first.

Release process:

- merge to main
- preview already validated
- auto-deploy production

Do not add release-please or multi-package versioning yet.

### Versioning Strategy

- use repo-level semver tags later
- templates track repo tags
- content updates deploy continuously

### Monitoring and Alerts

Initial approach:

- Vercel logs
- basic web error capture later if needed

Postpone:

- Sentry integration
- custom uptime checks
- alerting rules

### Infra That Can Be Postponed

- `docker-compose.yml`
- `infra/docker/*`
- `infra/monitoring/*`
- `infra/ci/release-please.yml`

## 13. TEAM / EXECUTION MODEL

### Solo-Founder Implementation Order

As a solo founder:

- build one vertical slice at a time
- never open more than one major phase in parallel
- finish content engine before polishing search
- finish one starter before starting another

Best solo sequence:

1. repo foundations
2. schemas and taxonomy
3. first content corpus
4. content engine
5. web skill surfaces
6. recipes/checklists/compare/glossary
7. first starter
8. search
9. CI and deploy

### If a Second Engineer Joins

Recommended split:

Engineer 1:

- content engine
- search
- tests
- CI

Engineer 2:

- web rendering
- templates/examples
- TON and Telegram integration helpers

Do not split by arbitrary folder ownership. Split by vertical outcome.

### Content Contributors Later

Onboard content contributors only after:

- content schema is stable
- validation is good
- style guide exists
- at least 5 strong reference entries exist

### Documentation Required Before External Contributions

- `content/root/CONTRIBUTING.md`
- `content/root/STYLE_GUIDE.md`
- `content/root/TAXONOMY.md`
- `docs/editorial/skill-writing-rules.md`
- `docs/editorial/citation-policy.md`
- `docs/editorial/content-review.md`
- example content templates for each collection

## 14. RISKS AND ANTI-PATTERNS

### 1. Too Much Scaffolding Too Early

Why dangerous:

- creates a false sense of progress
- burns time on folders instead of product

How to avoid:

- only implement code behind the next shipped user outcome
- leave many folders empty without apology

### 2. Building API or Worker Before the Content Engine Is Real

Why dangerous:

- duplicates logic
- locks you into service boundaries too early

How to avoid:

- keep everything static-first and in-process until the content build or search build truly needs separation

### 3. Overengineering Search

Why dangerous:

- search can consume weeks without improving launch usefulness

How to avoid:

- ship lexical search first
- add synonyms before embeddings
- require actual query failures before adding retrieval complexity

### 4. Splitting Into Too Many Packages Too Early

Why dangerous:

- creates maintenance overhead and unstable APIs

How to avoid:

- only extract after the second real consumer
- keep most UI in `apps/web` initially

### 5. Shipping Too Many Thin Skills

Why dangerous:

- the site looks broad but feels low-value

How to avoid:

- ship 6 to 8 strong skills first
- require each skill to answer a real TON workflow question

### 6. Content System Without Strict Validation

Why dangerous:

- link rot and inconsistent metadata will accumulate immediately

How to avoid:

- make validation a hard gate
- fail on broken links and invalid tags

### 7. Empty Shells That Look Complete

Why dangerous:

- destroys trust
- users bounce when pages are placeholders

How to avoid:

- do not link empty pages
- do not implement routes until content exists

### 8. Letting Filesystem Slugs and Metadata Slugs Drift

Why dangerous:

- routing bugs, duplicate pages, broken search results

How to avoid:

- canonical slug comes from directory or filename
- validate any slug field against the path

### 9. Treating Human and Agent Surfaces as Separate Products

Why dangerous:

- they drift and contradict each other

How to avoid:

- one shared content model
- explicit rules for how `SKILL.md` and `index.mdx` differ
- common validation and relationship metadata

### 10. Using Internal Workspace Packages in Public Templates Too Early

Why dangerous:

- templates become harder to copy and adopt outside the monorepo

How to avoid:

- first template should mostly depend on public upstream packages
- only consume local packages if they are stable and genuinely useful

### 11. Building Agent Features Before the Core Site Works

Why dangerous:

- “agent-native” becomes a marketing claim with no solid substrate

How to avoid:

- ship raw skill endpoints and llms files first
- postpone chat, ask APIs, and MCP abstractions

### 12. Making Contributor Workflow Heavier Than the Product

Why dangerous:

- process overhead slows the only thing that matters: useful content and working templates

How to avoid:

- document only stable systems
- keep contributor requirements minimal until the first public release

## 15. FINAL BUILD ORDER SUMMARY

1. Make the root workspace actually run.
2. Boot `apps/web` with a minimal homepage.
3. Implement `packages/config` and `packages/taxonomy`.
4. Define content schemas in `packages/content-engine`.
5. Write `content/root` docs.
6. Author the first 6 to 8 core skills with real `metadata.json`, `SKILL.md`, and `index.mdx`.
7. Author the first recipes, checklists, compare pages, and glossary terms.
8. Implement the content engine loaders, validators, and generated manifest pipeline.
9. Implement `build-content` and `validate-content`.
10. Build the site shell and marketing pages.
11. Implement `/skill` and `/skill/[slug]`.
12. Implement raw `SKILL.md` routes.
13. Generate `llms.txt` and `llms-full.txt`.
14. Implement recipes, checklists, compare, glossary, and tag rendering.
15. Add related navigation and tighten information architecture.
16. Build one polished starter: `templates/tma-next-ton-connect`.
17. Add three minimal examples.
18. Implement search v1 with a build-time index.
19. Add tests for schema, links, routing, llms output, and search.
20. Add CI gates and preview deployments.
21. Deploy the first public version.
22. Only after launch, extract thin TON and Telegram helpers if duplication is proven.
23. Only after usage pressure appears, consider `apps/api`, `apps/worker`, `apps/playground`, analytics, or agent services.

The shipping path is:

- build the content spine
- build the human and agent surfaces on top of it
- prove one starter template
- add search
- harden CI
- launch

Everything else is optional until it is forced by real usage.
