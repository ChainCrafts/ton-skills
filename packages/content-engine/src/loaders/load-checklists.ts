import { validateChecklistDirectory } from "../schema/content-schema.js";
import type { GeneratedChecklist } from "../types.js";

import {
  type LoaderContext,
  type LoaderOptions,
  loadDirectoryCollection,
  parseMarkdownFile,
  sortStrings,
  toRepoRelativePath,
} from "./shared.js";

async function loadChecklistDirectory(
  directory: string,
  context: LoaderContext,
): Promise<GeneratedChecklist> {
  const validated = await validateChecklistDirectory(directory, context);
  const index = await parseMarkdownFile(validated.files.indexPath);

  return {
    kind: "checklist",
    slug: validated.slug,
    ref: `checklist:${validated.slug}`,
    route: validated.route,
    title: validated.metadata.title,
    summary: validated.metadata.summary,
    audiences: sortStrings(validated.metadata.audiences),
    difficulty: validated.metadata.difficulty,
    tags: sortStrings(validated.metadata.tags),
    prerequisites: sortStrings(validated.metadata.prerequisites),
    related: sortStrings(validated.metadata.related),
    skills: sortStrings(validated.metadata.skills),
    index,
    sourcePaths: {
      directory: toRepoRelativePath(context.repoPaths, validated.directory),
      metadata: toRepoRelativePath(context.repoPaths, validated.files.metadataPath),
      index: toRepoRelativePath(context.repoPaths, validated.files.indexPath),
    },
  };
}

export async function loadChecklists(options: LoaderOptions = {}): Promise<GeneratedChecklist[]> {
  const checklists = await loadDirectoryCollection(options, "checklist", loadChecklistDirectory);
  return checklists.sort((left, right) => left.slug.localeCompare(right.slug));
}
