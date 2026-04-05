# Content Taxonomy

TONSkills strictly separates content by its purpose and shape. The following routeable content types are supported:

## Skills (`content/skills/`)
Skills represent large, foundational mental models (e.g. `wallets`, `messages`, `contracts`). Every skill includes:
- `index.mdx`: Human-readable educational baseline.
- `SKILL.md`: A machine-readable, dense system prompt variant for LLMs.
- `metadata.json`: Typing, relationships, and tags.

## Recipes (`content/recipes/`)
Recipes describe "how to do exactly X." They are highly specific implementation guides that tie directly to skills.

## Checklists (`content/checklists/`)
Checklists act as procedural, production-readiness reviews (e.g. `security-review`, `payment-flow-review`). They enforce best practices before a feature goes live.

## Compare (`content/compare/`)
Compare pages explicitly contrast two easily confused concepts (e.g. `masterchain-vs-basechain`).

## Glossary (`content/glossary/`)
Short, discrete definitions of key TON terminology, used to prevent repetition in longer educational content.
