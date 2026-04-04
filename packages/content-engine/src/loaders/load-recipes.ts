import { validateRecipeDirectory } from "../schema/content-schema.js";
import type { GeneratedRecipe } from "../types.js";

import {
  type LoaderContext,
  type LoaderOptions,
  loadDirectoryCollection,
  parseMarkdownFile,
  sortStrings,
  toRepoRelativePath,
} from "./shared.js";

async function loadRecipeDirectory(
  directory: string,
  context: LoaderContext,
): Promise<GeneratedRecipe> {
  const validated = await validateRecipeDirectory(directory, context);
  const index = await parseMarkdownFile(validated.files.indexPath);

  return {
    kind: "recipe",
    slug: validated.slug,
    ref: `recipe:${validated.slug}`,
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

export async function loadRecipes(options: LoaderOptions = {}): Promise<GeneratedRecipe[]> {
  const recipes = await loadDirectoryCollection(options, "recipe", loadRecipeDirectory);
  return recipes.sort((left, right) => left.slug.localeCompare(right.slug));
}
