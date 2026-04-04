import { readFile, readdir, stat } from "node:fs/promises";
import { join, relative } from "node:path";

import type { ParsedMarkdownDocument } from "../parsers/parse-markdown.js";
import { parseMarkdown } from "../parsers/parse-markdown.js";
import { type RepoPaths, getRepoPaths } from "../paths.js";
import {
  CONTENT_KIND_TO_DIRECTORY,
  type ContentDirectoryName,
  type ContentRef,
  type ValidationContext,
  listDiscoveredContentRefs,
  listDiscoveredSkillSlugs,
} from "../schema/content-schema.js";

export interface LoaderOptions extends ValidationContext {
  repoPaths?: RepoPaths;
}

export interface LoaderContext extends ValidationContext {
  repoPaths: RepoPaths;
}

export interface TemplateDirectoryIndex {
  available: string[];
  empty: string[];
}

export function sortStrings<TValue extends string>(values: readonly TValue[]): TValue[] {
  return [...values].sort((left, right) => left.localeCompare(right));
}

export function toRepoRelativePath(repoPaths: RepoPaths, absolutePath: string): string {
  return relative(repoPaths.repoRoot, absolutePath).replaceAll("\\", "/");
}

export function toSkillRef(skillSlug: string): ContentRef {
  return `skill:${skillSlug}` as ContentRef;
}

export async function parseMarkdownFile(filePath: string): Promise<ParsedMarkdownDocument> {
  return parseMarkdown(await readFile(filePath, "utf8"));
}

async function hasDirectoryContent(directory: string): Promise<boolean> {
  const entries = await readdir(directory, { withFileTypes: true });
  return entries.some((entry) => entry.isDirectory() || entry.isFile());
}

export async function listTemplateDirectories(repoPaths: RepoPaths): Promise<TemplateDirectoryIndex> {
  let templatesStat;
  try {
    templatesStat = await stat(repoPaths.templatesDir);
  } catch (error) {
    const nodeError = error as NodeJS.ErrnoException;
    if (nodeError.code === "ENOENT") {
      return { available: [], empty: [] };
    }

    throw error;
  }

  if (!templatesStat.isDirectory()) {
    throw new Error(`Expected ${repoPaths.templatesDir} to exist and be a directory.`);
  }

  const entries = await readdir(repoPaths.templatesDir, { withFileTypes: true });
  const directories = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => ({
        name: entry.name,
        hasContent: await hasDirectoryContent(join(repoPaths.templatesDir, entry.name)),
      })),
  );

  return {
    available: directories
      .filter((entry) => entry.hasContent)
      .map((entry) => entry.name)
      .sort(),
    empty: directories
      .filter((entry) => !entry.hasContent)
      .map((entry) => entry.name)
      .sort(),
  };
}

export async function resolveLoaderContext(options: LoaderOptions = {}): Promise<LoaderContext> {
  const repoPaths = options.repoPaths ?? getRepoPaths();
  const templateDirectories = await listTemplateDirectories(repoPaths);
  const knownContentRefs = sortStrings(
    (options.knownContentRefs ?? (await listDiscoveredContentRefs(repoPaths.contentDir))) as
      | readonly ContentRef[]
      | ContentRef[],
  );
  const knownSkillSlugs = sortStrings(
    (options.knownSkillSlugs ?? (await listDiscoveredSkillSlugs(repoPaths.contentDir))) as
      | readonly string[]
      | string[],
  );

  return {
    repoPaths,
    knownContentRefs,
    knownSkillSlugs,
    knownTemplateRefs: sortStrings(
      (options.knownTemplateRefs ?? templateDirectories.available) as readonly string[] | string[],
    ),
    emptyTemplateRefs: sortStrings(
      (options.emptyTemplateRefs ?? templateDirectories.empty) as readonly string[] | string[],
    ),
  };
}

export async function listCollectionEntryDirectories(
  repoPaths: RepoPaths,
  directoryName: ContentDirectoryName,
): Promise<string[]> {
  const collectionDirectory = join(repoPaths.contentDir, directoryName);
  const collectionStat = await stat(collectionDirectory);

  if (!collectionStat.isDirectory()) {
    throw new Error(`Expected ${collectionDirectory} to exist and be a directory.`);
  }

  const entries = await readdir(collectionDirectory, { withFileTypes: true });
  const directories = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        const directory = join(collectionDirectory, entry.name);
        return (await hasDirectoryContent(directory)) ? directory : null;
      }),
  );

  return directories.filter((directory): directory is string => directory !== null).sort();
}

export async function loadDirectoryCollection<TValue>(
  options: LoaderOptions,
  contentKind: keyof typeof CONTENT_KIND_TO_DIRECTORY,
  loadEntry: (directory: string, context: LoaderContext) => Promise<TValue>,
): Promise<TValue[]> {
  const context = await resolveLoaderContext(options);
  const directoryName = CONTENT_KIND_TO_DIRECTORY[contentKind];
  const directories = await listCollectionEntryDirectories(context.repoPaths, directoryName);

  return Promise.all(directories.map((directory) => loadEntry(directory, context)));
}
