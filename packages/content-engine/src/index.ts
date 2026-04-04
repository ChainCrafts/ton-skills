import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { basename, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { CONTENT_TAGS, CORE_SKILLS, DIFFICULTY_LEVELS } from "@tonskills/taxonomy";

export const CONTENT_SOURCE_DIR = "content";
export const GENERATED_DATA_DIR = "data/generated";
export const CONTENT_MANIFEST_FILE = "content-manifest.json";

export interface RepoPaths {
  repoRoot: string;
  contentDir: string;
  generatedDir: string;
  manifestPath: string;
}

export interface CollectionSummary {
  name: string;
  directory: string;
  fileCount: number;
}

export interface ContentManifest {
  generatedAt: string;
  sourceRoot: string;
  generatedFile: string;
  collections: CollectionSummary[];
  taxonomy: {
    skills: number;
    tags: number;
    difficulties: number;
  };
}

const SUPPORTED_CONTENT_EXTENSIONS = [".json", ".md", ".mdx", ".txt", ".yaml", ".yml"] as const;

export function getRepoPaths(): RepoPaths {
  const packageDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
  const repoRoot = resolve(packageDir, "../..");

  return {
    repoRoot,
    contentDir: join(repoRoot, CONTENT_SOURCE_DIR),
    generatedDir: join(repoRoot, GENERATED_DATA_DIR),
    manifestPath: join(repoRoot, GENERATED_DATA_DIR, CONTENT_MANIFEST_FILE),
  };
}

async function countSupportedFiles(directory: string): Promise<number> {
  const entries = await readdir(directory, { withFileTypes: true });

  let total = 0;
  for (const entry of entries) {
    const absolutePath = join(directory, entry.name);

    if (entry.isDirectory()) {
      total += await countSupportedFiles(absolutePath);
      continue;
    }

    if (SUPPORTED_CONTENT_EXTENSIONS.some((extension) => entry.name.endsWith(extension))) {
      total += 1;
    }
  }

  return total;
}

async function listCollections(contentDir: string): Promise<CollectionSummary[]> {
  const entries = await readdir(contentDir, { withFileTypes: true });
  const collections = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .sort((left, right) => left.name.localeCompare(right.name))
      .map(async (entry) => {
        const absolutePath = join(contentDir, entry.name);
        const fileCount = await countSupportedFiles(absolutePath);

        return {
          name: entry.name,
          directory: relative(resolve(contentDir, ".."), absolutePath).replaceAll("\\", "/"),
          fileCount,
        };
      }),
  );

  return collections;
}

export async function buildContentManifest(): Promise<ContentManifest> {
  const repoPaths = getRepoPaths();
  await mkdir(repoPaths.generatedDir, { recursive: true });

  const sourceStat = await stat(repoPaths.contentDir);
  if (!sourceStat.isDirectory()) {
    throw new Error(`Expected ${repoPaths.contentDir} to exist and be a directory.`);
  }

  const manifest: ContentManifest = {
    generatedAt: new Date().toISOString(),
    sourceRoot: basename(repoPaths.contentDir),
    generatedFile: relative(repoPaths.repoRoot, repoPaths.manifestPath).replaceAll("\\", "/"),
    collections: await listCollections(repoPaths.contentDir),
    taxonomy: {
      skills: CORE_SKILLS.length,
      tags: CONTENT_TAGS.length,
      difficulties: DIFFICULTY_LEVELS.length,
    },
  };

  await writeFile(repoPaths.manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  return manifest;
}

export async function readContentManifest(): Promise<ContentManifest | null> {
  const { manifestPath } = getRepoPaths();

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

export async function ensureContentManifest(): Promise<ContentManifest> {
  const manifest = await readContentManifest();
  return manifest ?? buildContentManifest();
}
