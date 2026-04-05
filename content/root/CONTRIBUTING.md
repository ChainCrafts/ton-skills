# Contributing

TONSkills requires structural discipline. Because all content is surfaced into an interconnected graph, we enforce strict schema validation.

## Adding Content

1. Determine the appropriate content type (Skill, Recipe, Checklist, Compare, Glossary).
2. Create the respective folder or file in the `content/` directory.
3. Your folder must include the required files (usually `metadata.json` and a markdown index file).
4. Do not embed frontmatter in markdown files, except for the glossary.
5. Provide explicit `prerequisites` and `related` refs.

## Validating Changes

Run `pnpm run test` or `pnpm util:validate` to ensure your content passes validation. The test suite strict-checks link resolution, required keys, taxonomy enum matches, and duplicate slugs.
