# TONSkills Style Guide

Use this guide when authoring any phase-0 content file.

## Titles And Summaries

- Keep titles short and specific.
- Write `summary` as one plain-text sentence on a single line.
- Do not put markdown, lists, or links inside `summary`.

## Slugs And Names

- Match the filesystem slug to the topic name readers will search for.
- Prefer lowercase hyphenated slugs.
- Do not invent alternate route names.

## `SKILL.md`

- Write for agents first: concise, operational, and explicit.
- Focus on when to use the skill, required inputs, key constraints, and expected outputs.
- Avoid long narrative sections or marketing language.

## `index.mdx`

- Write for humans: explain concepts, tradeoffs, examples, and references.
- Use headings, lists, and short paragraphs.
- Keep the page aligned with the same concept as `SKILL.md`.

## `checklist.mdx`

- Use only when the checklist is specific to the same skill.
- Keep items actionable and verifiable.
- Move generic review flows into standalone checklist entries instead.

## Glossary Entries

- Put metadata in frontmatter and explanation in the body.
- Define the term in the first paragraph.
- Use aliases only for real alternate spellings or phrases.

## Links And Relationships

- Prefer explicit related references in metadata over ad hoc inline linking.
- Use canonical collection names in prose and routes.
- Keep prerequisites narrow and concrete.
