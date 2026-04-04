import { readdir, stat } from "node:fs/promises";
import { extname, join } from "node:path";

import { parseMarkdown } from "../parsers/parse-markdown.js";
import { validateGlossaryEntry } from "../schema/content-schema.js";
import type { GeneratedGlossaryEntry } from "../types.js";
import {
  type LoaderOptions,
  resolveLoaderContext,
  sortStrings,
  toRepoRelativePath,
} from "./shared.js";

export async function loadGlossary(options: LoaderOptions = {}): Promise<GeneratedGlossaryEntry[]> {
  const context = await resolveLoaderContext(options);
  const glossaryDirectory = join(context.repoPaths.contentDir, "glossary");
  const glossaryStat = await stat(glossaryDirectory);

  if (!glossaryStat.isDirectory()) {
    throw new Error(`Expected ${glossaryDirectory} to exist and be a directory.`);
  }

  const entries = await readdir(glossaryDirectory, { withFileTypes: true });
  const glossaryFiles = (
    await Promise.all(
      entries
        .filter((entry) => entry.isFile() && extname(entry.name) === ".mdx")
        .map(async (entry) => {
          const filePath = join(glossaryDirectory, entry.name);
          const fileStat = await stat(filePath);
          return fileStat.size > 0 ? filePath : null;
        }),
    )
  )
    .filter((filePath): filePath is string => filePath !== null)
    .sort((left, right) => left.localeCompare(right));

  const glossaryEntries = await Promise.all(
    glossaryFiles.map(async (filePath) => {
      const validated = await validateGlossaryEntry(filePath, context);

      return {
        kind: "glossary",
        slug: validated.slug,
        ref: `glossary:${validated.slug}`,
        route: validated.route,
        term: validated.frontmatter.term,
        summary: validated.frontmatter.summary,
        aliases: sortStrings(validated.frontmatter.aliases ?? []),
        tags: sortStrings(validated.frontmatter.tags ?? []),
        skills: sortStrings(validated.frontmatter.skills ?? []),
        related: sortStrings(validated.frontmatter.related ?? []),
        body: parseMarkdown(validated.body),
        sourcePaths: {
          file: toRepoRelativePath(context.repoPaths, validated.filePath),
        },
      } satisfies GeneratedGlossaryEntry;
    }),
  );

  return glossaryEntries.sort((left, right) => left.slug.localeCompare(right.slug));
}
