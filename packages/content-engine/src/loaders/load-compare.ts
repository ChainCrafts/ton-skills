import { validateCompareDirectory } from "../schema/content-schema.js";
import type { GeneratedCompare } from "../types.js";

import {
  type LoaderContext,
  type LoaderOptions,
  loadDirectoryCollection,
  parseMarkdownFile,
  sortStrings,
  toRepoRelativePath,
} from "./shared.js";

async function loadCompareDirectory(
  directory: string,
  context: LoaderContext,
): Promise<GeneratedCompare> {
  const validated = await validateCompareDirectory(directory, context);
  const index = await parseMarkdownFile(validated.files.indexPath);

  return {
    kind: "compare",
    slug: validated.slug,
    ref: `compare:${validated.slug}`,
    route: validated.route,
    title: validated.metadata.title,
    summary: validated.metadata.summary,
    audiences: sortStrings(validated.metadata.audiences),
    difficulty: validated.metadata.difficulty,
    tags: sortStrings(validated.metadata.tags),
    prerequisites: sortStrings(validated.metadata.prerequisites),
    related: sortStrings(validated.metadata.related),
    skills: sortStrings(validated.metadata.skills),
    subjects: validated.metadata.subjects,
    index,
    sourcePaths: {
      directory: toRepoRelativePath(context.repoPaths, validated.directory),
      metadata: toRepoRelativePath(context.repoPaths, validated.files.metadataPath),
      index: toRepoRelativePath(context.repoPaths, validated.files.indexPath),
    },
  };
}

export async function loadCompare(options: LoaderOptions = {}): Promise<GeneratedCompare[]> {
  const compareEntries = await loadDirectoryCollection(options, "compare", loadCompareDirectory);
  return compareEntries.sort((left, right) => left.slug.localeCompare(right.slug));
}
