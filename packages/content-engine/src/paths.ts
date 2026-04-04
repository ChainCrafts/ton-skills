import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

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

function looksLikeRepoRoot(candidate: string): boolean {
  return existsSync(join(candidate, CONTENT_SOURCE_DIR, "root", "SKILL.md"));
}

function discoverRepoRootFromCwd(start = process.cwd()): string {
  let current = resolve(start);

  for (;;) {
    if (looksLikeRepoRoot(current)) {
      return current;
    }

    const parent = resolve(current, "..");
    if (parent === current) {
      throw new Error(
        `Unable to locate repo root from ${start}. Set TONSKILLS_REPO_ROOT explicitly.`,
      );
    }

    current = parent;
  }
}

export function getRepoPaths(repoRoot = process.env.TONSKILLS_REPO_ROOT): RepoPaths {
  if (repoRoot) {
    return createRepoPaths(repoRoot);
  }

  return createRepoPaths(discoverRepoRootFromCwd());
}
