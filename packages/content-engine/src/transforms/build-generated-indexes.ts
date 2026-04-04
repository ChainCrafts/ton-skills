import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { basename, join, relative } from "node:path";

import { CONTENT_TAGS, DIFFICULTY_LEVELS, SKILL_SLUGS } from "@tonskills/taxonomy";

import { loadChecklists } from "../loaders/load-checklists.js";
import { loadCompare } from "../loaders/load-compare.js";
import { loadGlossary } from "../loaders/load-glossary.js";
import { loadRecipes } from "../loaders/load-recipes.js";
import { loadSkills } from "../loaders/load-skills.js";
import { sortStrings, toSkillRef } from "../loaders/shared.js";
import { CONTENT_MANIFEST_FILE, type RepoPaths, getRepoPaths } from "../paths.js";
import {
  type ContentRef,
  SCOPED_CONTENT_DIRECTORIES,
  type SlugDescriptor,
  assertNoDuplicateSlugs,
  assertUniqueCanonicalRoutes,
  validateRootContent,
} from "../schema/content-schema.js";
import type {
  CollectionSummary,
  ContentManifest,
  GeneratedContentArtifacts,
  GeneratedGlossaryEntry,
  GeneratedGlossaryIndex,
  GeneratedRelationshipsIndex,
  GeneratedRouteableContent,
  GeneratedTagIndex,
} from "../types.js";

const GENERATED_INDEX_FILES = [
  "data/generated/content-manifest.json",
  "data/generated/skills.json",
  "data/generated/recipes.json",
  "data/generated/checklists.json",
  "data/generated/compare.json",
  "data/generated/glossary.json",
  "data/generated/relationships.json",
  "data/generated/tag-index.json",
  "data/generated/glossary-index.json",
] as const;

const SUPPORTED_CONTENT_EXTENSIONS = [".json", ".md", ".mdx", ".txt", ".yaml", ".yml"] as const;

function serializeJson(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function toSlugDescriptor(entry: GeneratedRouteableContent): SlugDescriptor {
  const source =
    "directory" in entry.sourcePaths ? entry.sourcePaths.directory : entry.sourcePaths.file;

  return {
    kind: entry.kind,
    slug: entry.slug,
    source,
  };
}

function getRelationshipRefs(entry: GeneratedRouteableContent): ContentRef[] {
  const refs = new Set<ContentRef>();

  if ("related" in entry) {
    for (const ref of entry.related) {
      refs.add(ref);
    }
  }

  if ("prerequisites" in entry) {
    for (const prerequisite of entry.prerequisites) {
      refs.add(toSkillRef(prerequisite));
    }
  }

  if ("skills" in entry) {
    for (const skill of entry.skills) {
      refs.add(toSkillRef(skill));
    }
  }

  return sortStrings([...refs]);
}

function buildRelationshipsIndex(
  entries: readonly GeneratedRouteableContent[],
): GeneratedRelationshipsIndex {
  const outbound: Record<string, ContentRef[]> = {};
  const allRefs = new Set<ContentRef>();

  for (const entry of entries) {
    allRefs.add(entry.ref);
    const refs = getRelationshipRefs(entry);
    outbound[entry.ref] = refs;

    for (const ref of refs) {
      allRefs.add(ref);
    }
  }

  const sortedRefs = sortStrings([...allRefs]);
  for (const ref of sortedRefs) {
    outbound[ref] ??= [];
  }

  const inbound: Record<string, ContentRef[]> = Object.fromEntries(
    sortedRefs.map((ref) => [ref, [] as ContentRef[]]),
  );

  for (const fromRef of sortedRefs) {
    const outboundRefs = outbound[fromRef] ?? [];
    for (const toRef of outboundRefs) {
      inbound[toRef]?.push(fromRef as ContentRef);
    }
  }

  for (const ref of sortedRefs) {
    inbound[ref] = sortStrings(inbound[ref] ?? []);
    outbound[ref] = sortStrings(outbound[ref] ?? []);
  }

  return { outbound, inbound };
}

function buildTagIndex(entries: readonly GeneratedRouteableContent[]): GeneratedTagIndex {
  const tagIndex = Object.fromEntries(
    CONTENT_TAGS.map((tag) => [tag, [] as ContentRef[]]),
  ) as GeneratedTagIndex;

  for (const entry of entries) {
    if (!("tags" in entry)) {
      continue;
    }

    for (const tag of entry.tags) {
      tagIndex[tag].push(entry.ref);
    }
  }

  for (const tag of CONTENT_TAGS) {
    tagIndex[tag] = sortStrings(tagIndex[tag]);
  }

  return tagIndex;
}

function normalizeGlossaryLookupKey(value: string): string {
  return value.trim().toLowerCase();
}

function buildGlossaryIndex(entries: readonly GeneratedGlossaryEntry[]): GeneratedGlossaryIndex {
  const lookupEntries = entries.flatMap((entry) => [
    [normalizeGlossaryLookupKey(entry.slug), entry.ref] as const,
    [normalizeGlossaryLookupKey(entry.term), entry.ref] as const,
    ...entry.aliases.map((alias) => [normalizeGlossaryLookupKey(alias), entry.ref] as const),
  ]);

  lookupEntries.sort(([left], [right]) => left.localeCompare(right));

  return {
    entries: [...entries],
    lookup: Object.fromEntries(lookupEntries),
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
  const collections = await Promise.all(
    SCOPED_CONTENT_DIRECTORIES.map(async (directoryName) => {
      const absolutePath = join(contentDir, directoryName);
      const directoryStat = await stat(absolutePath);
      const fileCount = await countSupportedFiles(absolutePath);

      if (!directoryStat.isDirectory()) {
        throw new Error(`Expected ${absolutePath} to exist and be a directory.`);
      }

      return {
        name: directoryName,
        directory: relative(join(contentDir, ".."), absolutePath).replaceAll("\\", "/"),
        fileCount,
      };
    }),
  );

  return collections;
}

function buildContentManifest(
  repoPaths: RepoPaths,
  collections: CollectionSummary[],
): ContentManifest {
  return {
    sourceRoot: basename(repoPaths.contentDir),
    generatedFile: `data/generated/${CONTENT_MANIFEST_FILE}`,
    generatedFiles: [...GENERATED_INDEX_FILES],
    collections,
    taxonomy: {
      skills: SKILL_SLUGS.length,
      tags: CONTENT_TAGS.length,
      difficulties: DIFFICULTY_LEVELS.length,
    },
  };
}

function createArtifactMap(artifacts: GeneratedContentArtifacts): Record<string, unknown> {
  return {
    "content-manifest.json": artifacts.manifest,
    "skills.json": artifacts.skills,
    "recipes.json": artifacts.recipes,
    "checklists.json": artifacts.checklists,
    "compare.json": artifacts.compare,
    "glossary.json": artifacts.glossary,
    "relationships.json": artifacts.relationships,
    "tag-index.json": artifacts.tagIndex,
    "glossary-index.json": artifacts.glossaryIndex,
  };
}

export async function validateContent(
  repoPaths: RepoPaths = getRepoPaths(),
): Promise<GeneratedContentArtifacts> {
  const root = await validateRootContent(join(repoPaths.contentDir, "root"));
  const [skills, recipes, checklists, compare, glossary, collections] = await Promise.all([
    loadSkills({ repoPaths }),
    loadRecipes({ repoPaths }),
    loadChecklists({ repoPaths }),
    loadCompare({ repoPaths }),
    loadGlossary({ repoPaths }),
    listCollections(repoPaths.contentDir),
  ]);

  const routeableEntries: GeneratedRouteableContent[] = [
    ...skills,
    ...recipes,
    ...checklists,
    ...compare,
    ...glossary,
  ];

  assertNoDuplicateSlugs(routeableEntries.map(toSlugDescriptor));
  assertUniqueCanonicalRoutes(routeableEntries.map(toSlugDescriptor));

  const relationships = buildRelationshipsIndex(routeableEntries);
  const tagIndex = buildTagIndex(routeableEntries);
  const glossaryIndex = buildGlossaryIndex(glossary);
  const manifest = buildContentManifest(repoPaths, collections);

  return {
    root,
    manifest,
    skills,
    recipes,
    checklists,
    compare,
    glossary,
    relationships,
    tagIndex,
    glossaryIndex,
  };
}

export async function buildGeneratedIndexes(
  repoPaths: RepoPaths = getRepoPaths(),
): Promise<GeneratedContentArtifacts> {
  const artifacts = await validateContent(repoPaths);
  const artifactMap = createArtifactMap(artifacts);

  await mkdir(repoPaths.generatedDir, { recursive: true });

  for (const [filename, payload] of Object.entries(artifactMap)) {
    await writeFile(join(repoPaths.generatedDir, filename), serializeJson(payload), "utf8");
  }

  return artifacts;
}
