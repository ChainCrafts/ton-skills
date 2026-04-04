import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { validateSkillDirectory } from "../schema/content-schema.js";
import type { GeneratedSkill } from "../types.js";

import {
  type LoaderContext,
  type LoaderOptions,
  loadDirectoryCollection,
  parseMarkdownFile,
  resolveLoaderContext,
  sortStrings,
  toRepoRelativePath,
} from "./shared.js";

async function loadSkillDirectory(
  directory: string,
  context: LoaderContext,
): Promise<GeneratedSkill> {
  const validated = await validateSkillDirectory(directory, context);
  const index = await parseMarkdownFile(validated.files.indexPath);
  const skill = await parseMarkdownFile(validated.files.skillPath ?? validated.files.indexPath);
  const checklist = validated.files.checklistPath
    ? await parseMarkdownFile(validated.files.checklistPath)
    : null;

  return {
    kind: "skill",
    slug: validated.slug,
    ref: `skill:${validated.slug}`,
    route: validated.route,
    title: validated.metadata.title,
    summary: validated.metadata.summary,
    audiences: sortStrings(validated.metadata.audiences),
    difficulty: validated.metadata.difficulty,
    tags: sortStrings(validated.metadata.tags),
    prerequisites: sortStrings(validated.metadata.prerequisites),
    related: sortStrings(validated.metadata.related),
    ...(validated.metadata.templateRefs
      ? { templateRefs: sortStrings(validated.metadata.templateRefs) }
      : {}),
    index,
    skill,
    sourcePaths: {
      directory: toRepoRelativePath(context.repoPaths, validated.directory),
      metadata: toRepoRelativePath(context.repoPaths, validated.files.metadataPath),
      index: toRepoRelativePath(context.repoPaths, validated.files.indexPath),
      skill: toRepoRelativePath(
        context.repoPaths,
        validated.files.skillPath ?? validated.files.indexPath,
      ),
      ...(validated.files.checklistPath
        ? {
            checklist: toRepoRelativePath(context.repoPaths, validated.files.checklistPath),
          }
        : {}),
    },
    ...(checklist ? { checklist } : {}),
  };
}

export async function loadSkills(options: LoaderOptions = {}): Promise<GeneratedSkill[]> {
  const skills = await loadDirectoryCollection(options, "skill", loadSkillDirectory);
  return skills.sort((left, right) => left.slug.localeCompare(right.slug));
}

export async function loadSkillBySlug(
  slug: string,
  options: LoaderOptions = {},
): Promise<GeneratedSkill | null> {
  const context = await resolveLoaderContext(options);
  const skills = await loadSkills({ ...options, repoPaths: context.repoPaths, ...context });
  return skills.find((entry) => entry.slug === slug) ?? null;
}

export async function readSkillSource(
  slug: string,
  options: LoaderOptions = {},
): Promise<string | null> {
  const context = await resolveLoaderContext(options);
  const skill = await loadSkillBySlug(slug, { ...options, repoPaths: context.repoPaths, ...context });
  if (!skill?.sourcePaths.skill) {
    return null;
  }

  return readFile(join(context.repoPaths.repoRoot, skill.sourcePaths.skill), "utf8");
}
