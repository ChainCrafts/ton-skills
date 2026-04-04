import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const CONTENT_SOURCE_DIR = "content";
export const GENERATED_DATA_DIR = "data/generated";
export const CONTENT_MANIFEST_FILE = "content-manifest.json";
export const TEMPLATES_SOURCE_DIR = "templates";

export interface RepoPaths {
  repoRoot: string;
  contentDir: string;
  generatedDir: string;
  manifestPath: string;
  templatesDir: string;
}

export function createRepoPaths(repoRoot: string): RepoPaths {
  const resolvedRepoRoot = resolve(repoRoot);
  const contentDir = join(resolvedRepoRoot, CONTENT_SOURCE_DIR);
  const generatedDir = join(resolvedRepoRoot, GENERATED_DATA_DIR);

  return {
    repoRoot: resolvedRepoRoot,
    contentDir,
    generatedDir,
    manifestPath: join(generatedDir, CONTENT_MANIFEST_FILE),
    templatesDir: join(resolvedRepoRoot, TEMPLATES_SOURCE_DIR),
  };
}

export function getRepoPaths(repoRoot = process.env.TONSKILLS_REPO_ROOT): RepoPaths {
  if (repoRoot) {
    return createRepoPaths(repoRoot);
  }

  const packageDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
  return createRepoPaths(resolve(packageDir, "../.."));
}
