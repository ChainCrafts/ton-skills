# Skill Writing Rules

This document defines how phase-0 skill content must be written so it can be rendered for humans and consumed by machines without ambiguity.

## File Responsibilities

### `metadata.json`

- This is the authoritative classification layer.
- Every required field must be present.
- Unknown keys are invalid.
- Do not duplicate metadata in `index.mdx` or `SKILL.md`.

### `SKILL.md`

- This is the agent-facing operational document.
- Write direct instructions, decision rules, constraints, and expected outputs.
- Keep it concise and explicit.
- Do not add frontmatter.

### `index.mdx`

- This is the human-facing explanatory page.
- Explain concepts, tradeoffs, and examples in readable prose.
- Keep it aligned with the same skill contract as `SKILL.md`.
- Do not add frontmatter.

### `checklist.mdx`

- This file is optional.
- Use it only for a checklist that belongs specifically to the same skill.
- If the checklist stands on its own, create a standalone checklist entry instead.

## Metadata Rules

All directory content requires:

- `kind`
- `title`
- `summary`
- `audiences`
- `difficulty`
- `tags`
- `prerequisites`
- `related`

Additional rules:

- `skill` uses the folder slug as identity and must not define `skills`.
- `skill` may define `templateRefs`, and each reference must match a non-empty directory in `templates/`.
- `recipe`, `checklist`, and `compare` must define `skills` with at least one valid skill slug.
- `compare` must define `subjects` with exactly two items.
- `summary` must remain a single-line plain-text sentence.

## Relationship Rules

- `prerequisites` may reference only valid skill slugs.
- `related` may reference only `skill`, `recipe`, `checklist`, `compare`, or `glossary`.
- Related references must use `"<kind>:<slug>"`.
- Self-references are invalid.

## Slugs And Routes

- The filesystem name is canonical.
- Slugs must be lowercase and hyphenated.
- Compare slugs must contain exactly one `-vs-`.
- Canonical detail routes are:
  - `/skill/<slug>`
  - `/recipes/<slug>`
  - `/checklists/<slug>`
  - `/compare/<slug>`
  - `/glossary/<slug>`
- Raw skill routes are `/skill/<slug>/SKILL.md`.
- The root routing document is exposed at `/SKILL.md`.

## Glossary Rules

- Glossary entries live in `content/glossary/<slug>.mdx`.
- Frontmatter is required for glossary entries.
- Required frontmatter fields: `kind`, `term`, `summary`.
- Optional frontmatter fields: `aliases`, `tags`, `skills`, `related`.
- Use aliases only for legitimate alternate search phrases.

## Editorial Expectations

- Prefer precise, technical wording over marketing language.
- Keep paragraphs short.
- Use lists when the content is procedural.
- Keep terminology consistent with taxonomy and route names.
