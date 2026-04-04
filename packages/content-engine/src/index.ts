import { readFile } from "node:fs/promises";

import { type RepoPaths, getRepoPaths } from "./paths.js";
import { buildGeneratedIndexes, validateContent } from "./transforms/build-generated-indexes.js";
import type { ContentManifest } from "./types.js";

export async function buildContentManifest(
  repoPaths: RepoPaths = getRepoPaths(),
): Promise<ContentManifest> {
  const { manifest } = await buildGeneratedIndexes(repoPaths);
  return manifest;
}

export async function readContentManifest(
  repoPaths: RepoPaths = getRepoPaths(),
): Promise<ContentManifest | null> {
  const { manifestPath } = repoPaths;

  try {
    const file = await readFile(manifestPath, "utf8");
    return JSON.parse(file) as ContentManifest;
  } catch (error) {
    const nodeError = error as NodeJS.ErrnoException;
    if (nodeError.code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

export async function ensureContentManifest(
  repoPaths: RepoPaths = getRepoPaths(),
): Promise<ContentManifest> {
  const manifest = await readContentManifest(repoPaths);
  return manifest ?? buildContentManifest(repoPaths);
}

export * from "./loaders/load-checklists.js";
export * from "./loaders/load-compare.js";
export * from "./loaders/load-glossary.js";
export * from "./loaders/load-root.js";
export * from "./loaders/load-recipes.js";
export * from "./loaders/load-skills.js";
export * from "./parsers/parse-markdown.js";
export * from "./paths.js";
export * from "./schema/content-schema.js";
export * from "./transforms/build-generated-indexes.js";
export * from "./types.js";
