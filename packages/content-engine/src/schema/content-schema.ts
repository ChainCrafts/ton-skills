import { readFile, readdir } from "node:fs/promises";
import { basename, extname, join } from "node:path";

import {
  AUDIENCES,
  type Audience,
  CONTENT_TAGS,
  type ContentTag,
  DIFFICULTY_LEVELS,
  type DifficultyLevel,
  SKILL_SLUGS,
  type SkillSlug,
} from "@tonskills/taxonomy";

export const CONTENT_KINDS = [
  "root",
  "skill",
  "recipe",
  "checklist",
  "compare",
  "glossary",
] as const;
export const ROUTEABLE_CONTENT_KINDS = [
  "skill",
  "recipe",
  "checklist",
  "compare",
  "glossary",
] as const;
export const SCOPED_CONTENT_DIRECTORIES = [
  "root",
  "skills",
  "recipes",
  "checklists",
  "compare",
  "glossary",
] as const;
export const CONTENT_KIND_TO_DIRECTORY = {
  root: "root",
  skill: "skills",
  recipe: "recipes",
  checklist: "checklists",
  compare: "compare",
  glossary: "glossary",
} as const;
export const ROUTEABLE_CONTENT_KIND_TO_SEGMENT = {
  skill: "skill",
  recipe: "recipes",
  checklist: "checklists",
  compare: "compare",
  glossary: "glossary",
} as const;
export const ROOT_REQUIRED_FILES = ["SKILL.md", "STYLE_GUIDE.md"] as const;
export const ROOT_OPTIONAL_FILES = [
  "ABOUT.md",
  "CONTRIBUTING.md",
  "ROADMAP.md",
  "TAXONOMY.md",
] as const;
export const SKILL_REQUIRED_FILES = ["metadata.json", "index.mdx", "SKILL.md"] as const;
export const SKILL_OPTIONAL_FILES = ["checklist.mdx"] as const;
export const DIRECTORY_CONTENT_REQUIRED_FILES = ["metadata.json", "index.mdx"] as const;
export const CONTENT_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const CONTENT_REF_REGEX =
  /^(skill|recipe|checklist|compare|glossary):([a-z0-9]+(?:-[a-z0-9]+)*)$/;

export type ContentKind = (typeof CONTENT_KINDS)[number];
export type RouteableContentKind = (typeof ROUTEABLE_CONTENT_KINDS)[number];
export type ContentDirectoryName = (typeof SCOPED_CONTENT_DIRECTORIES)[number];
export type ReferenceableContentKind = Exclude<ContentKind, "root">;
export type ContentRef = `${ReferenceableContentKind}:${string}`;
export type DirectoryContentKind = Exclude<ContentKind, "root" | "glossary">;

export interface ValidationContext {
  knownContentRefs?: readonly ContentRef[];
  knownSkillSlugs?: readonly string[];
  knownTemplateRefs?: readonly string[];
  emptyTemplateRefs?: readonly string[];
}

export interface BaseDirectoryMetadata {
  kind: DirectoryContentKind;
  title: string;
  summary: string;
  audiences: Audience[];
  difficulty: DifficultyLevel;
  tags: ContentTag[];
  prerequisites: SkillSlug[];
  related: ContentRef[];
}

export interface SkillMetadata extends BaseDirectoryMetadata {
  kind: "skill";
  templateRefs?: string[];
}

export interface RecipeMetadata extends BaseDirectoryMetadata {
  kind: "recipe";
  skills: SkillSlug[];
}

export interface ChecklistMetadata extends BaseDirectoryMetadata {
  kind: "checklist";
  skills: SkillSlug[];
}

export interface CompareMetadata extends BaseDirectoryMetadata {
  kind: "compare";
  skills: SkillSlug[];
  subjects: [string, string];
}

export type DirectoryMetadata =
  | SkillMetadata
  | RecipeMetadata
  | ChecklistMetadata
  | CompareMetadata;

export interface GlossaryFrontmatter {
  kind: "glossary";
  term: string;
  summary: string;
  aliases?: string[];
  tags?: ContentTag[];
  skills?: SkillSlug[];
  related?: ContentRef[];
}

export interface ValidatedRootContent {
  kind: "root";
  directory: string;
  files: {
    required: Record<(typeof ROOT_REQUIRED_FILES)[number], string>;
    optional: Partial<Record<(typeof ROOT_OPTIONAL_FILES)[number], string>>;
  };
}

export interface ValidatedDirectoryContent<
  TKind extends DirectoryContentKind = DirectoryContentKind,
> {
  kind: TKind;
  slug: string;
  route: string;
  directory: string;
  metadata: Extract<DirectoryMetadata, { kind: TKind }>;
  files: {
    metadataPath: string;
    indexPath: string;
    skillPath?: string;
    checklistPath?: string;
  };
}

export interface ValidatedGlossaryEntry {
  kind: "glossary";
  slug: string;
  route: string;
  filePath: string;
  frontmatter: GlossaryFrontmatter;
  body: string;
}

export interface SlugDescriptor {
  kind: RouteableContentKind;
  slug: string;
  source: string;
}

export class ContentValidationError extends Error {
  readonly issues: string[];

  constructor(message: string, issues: string[]) {
    super(message);
    this.name = "ContentValidationError";
    this.issues = issues;
  }
}

const baseDirectoryMetadataKeys = [
  "kind",
  "title",
  "summary",
  "audiences",
  "difficulty",
  "tags",
  "prerequisites",
  "related",
] as const;
const skillMetadataKeys = [...baseDirectoryMetadataKeys, "templateRefs"] as const;
const secondaryMetadataKeys = [...baseDirectoryMetadataKeys, "skills"] as const;
const compareMetadataKeys = [...secondaryMetadataKeys, "subjects"] as const;
const glossaryFrontmatterKeys = [
  "kind",
  "term",
  "summary",
  "aliases",
  "tags",
  "skills",
  "related",
] as const;
const audienceSet = new Set<string>(AUDIENCES);
const tagSet = new Set<string>(CONTENT_TAGS);
const difficultySet = new Set<string>(DIFFICULTY_LEVELS);
const routeableKindSet = new Set<RouteableContentKind>(ROUTEABLE_CONTENT_KINDS);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function hasMarkdownFrontmatter(source: string): boolean {
  return source.trimStart().startsWith("---\n") || source.trimStart().startsWith("---\r\n");
}

function validateSlug(slug: string, label: string, issues: string[]): void {
  if (!CONTENT_SLUG_REGEX.test(slug)) {
    issues.push(`${label} must match ${CONTENT_SLUG_REGEX.source}.`);
  }
}

function validateSummary(summary: unknown, label: string, issues: string[]): summary is string {
  if (!isNonEmptyString(summary)) {
    issues.push(`${label} must be a non-empty string.`);
    return false;
  }

  if (summary.includes("\n") || summary.includes("\r")) {
    issues.push(`${label} must be a single-line plain text summary.`);
    return false;
  }

  return true;
}

function validateString(value: unknown, label: string, issues: string[]): value is string {
  if (!isNonEmptyString(value)) {
    issues.push(`${label} must be a non-empty string.`);
    return false;
  }

  return true;
}

function validateAllowedStringArray<TValue extends string>(
  value: unknown,
  label: string,
  allowed: ReadonlySet<string>,
  issues: string[],
  options: { minimumLength?: number; itemLabel?: string } = {},
): TValue[] {
  if (!Array.isArray(value)) {
    issues.push(`${label} must be an array.`);
    return [];
  }

  const strings = value.filter((entry): entry is string => typeof entry === "string");
  if (strings.length !== value.length) {
    issues.push(`${label} must contain only strings.`);
    return [];
  }

  const normalized = strings.map((entry) => entry.trim()).filter((entry) => entry.length > 0);
  if (normalized.length !== strings.length) {
    issues.push(`${label} must not contain empty values.`);
  }

  if ((options.minimumLength ?? 0) > normalized.length) {
    issues.push(`${label} must contain at least ${options.minimumLength} item(s).`);
  }

  if (new Set(normalized).size !== normalized.length) {
    issues.push(`${label} must not contain duplicates.`);
  }

  const itemLabel = options.itemLabel ?? label;
  for (const entry of normalized) {
    if (!allowed.has(entry)) {
      issues.push(`${itemLabel} contains unknown value "${entry}".`);
    }
  }

  return normalized as TValue[];
}

function validatePlainStringArray(
  value: unknown,
  label: string,
  issues: string[],
  options: { minimumLength?: number } = {},
): string[] {
  if (!Array.isArray(value)) {
    issues.push(`${label} must be an array.`);
    return [];
  }

  const strings = value.filter((entry): entry is string => typeof entry === "string");
  if (strings.length !== value.length) {
    issues.push(`${label} must contain only strings.`);
    return [];
  }

  const normalized = strings.map((entry) => entry.trim()).filter((entry) => entry.length > 0);
  if (normalized.length !== strings.length) {
    issues.push(`${label} must not contain empty values.`);
  }

  if ((options.minimumLength ?? 0) > normalized.length) {
    issues.push(`${label} must contain at least ${options.minimumLength} item(s).`);
  }

  if (new Set(normalized).size !== normalized.length) {
    issues.push(`${label} must not contain duplicates.`);
  }

  return normalized;
}

function validateTemplateRefs(
  value: unknown,
  label: string,
  context: ValidationContext,
  issues: string[],
): string[] | undefined {
  if (value === undefined) {
    return undefined;
  }

  const templateRefs = validatePlainStringArray(value, label, issues);
  const knownTemplateRefs = new Set(context.knownTemplateRefs ?? []);
  const emptyTemplateRefs = new Set(context.emptyTemplateRefs ?? []);

  for (const templateRef of templateRefs) {
    if (knownTemplateRefs.has(templateRef)) {
      continue;
    }

    if (emptyTemplateRefs.has(templateRef)) {
      issues.push(
        `${label} contains "${templateRef}", but templates/${templateRef} is empty and cannot be referenced yet.`,
      );
      continue;
    }

    issues.push(`${label} contains unknown template "${templateRef}".`);
  }

  return templateRefs.length > 0
    ? [...new Set(templateRefs)].sort((left, right) => left.localeCompare(right))
    : [];
}

function parseContentRef(ref: string, label: string, issues: string[]): ContentRef | null {
  const match = ref.match(CONTENT_REF_REGEX);
  if (!match) {
    issues.push(`${label} must match "<kind>:<slug>" and use a routeable kind.`);
    return null;
  }

  const kind = match[1];
  const slug = match[2];
  if (!kind || !slug) {
    issues.push(`${label} must match "<kind>:<slug>" and use a routeable kind.`);
    return null;
  }

  if (!routeableKindSet.has(kind as RouteableContentKind)) {
    issues.push(`${label} must use a routeable content kind.`);
    return null;
  }

  validateSlug(slug, `${label} slug`, issues);
  return `${kind}:${slug}` as ContentRef;
}

function validateRelatedRefs(
  value: unknown,
  kind: ReferenceableContentKind,
  slug: string,
  label: string,
  context: ValidationContext,
  issues: string[],
): ContentRef[] {
  const rawRefs = validatePlainStringArray(value, label, issues);
  const knownContentRefs = context.knownContentRefs ? new Set(context.knownContentRefs) : null;
  const parsedRefs: ContentRef[] = [];

  for (const rawRef of rawRefs) {
    const parsedRef = parseContentRef(rawRef, `${label} entry "${rawRef}"`, issues);
    if (!parsedRef) {
      continue;
    }

    if (parsedRef === `${kind}:${slug}`) {
      issues.push(`${label} must not include self-reference "${parsedRef}".`);
      continue;
    }

    if (knownContentRefs && !knownContentRefs.has(parsedRef)) {
      issues.push(`${label} contains unknown reference "${parsedRef}".`);
      continue;
    }

    parsedRefs.push(parsedRef);
  }

  return parsedRefs;
}

function validateMetadataKeys(
  value: Record<string, unknown>,
  allowedKeys: readonly string[],
  label: string,
  issues: string[],
): void {
  const unknownKeys = Object.keys(value).filter((key) => !allowedKeys.includes(key));
  if (unknownKeys.length > 0) {
    issues.push(`${label} contains unknown field(s): ${unknownKeys.join(", ")}.`);
  }
}

function validateDifficulty(
  value: unknown,
  label: string,
  issues: string[],
): DifficultyLevel | null {
  if (!validateString(value, label, issues)) {
    return null;
  }

  if (!difficultySet.has(value)) {
    issues.push(`${label} must be one of ${DIFFICULTY_LEVELS.join(", ")}.`);
    return null;
  }

  return value as DifficultyLevel;
}

function validateSubjects(
  value: unknown,
  label: string,
  issues: string[],
): [string, string] | null {
  const subjects = validatePlainStringArray(value, label, issues, { minimumLength: 2 });
  if (subjects.length !== 2) {
    issues.push(`${label} must contain exactly 2 entries.`);
    return null;
  }

  const [leftSubject, rightSubject] = subjects;
  if (!leftSubject || !rightSubject) {
    issues.push(`${label} must contain exactly 2 entries.`);
    return null;
  }

  if (leftSubject === rightSubject) {
    issues.push(`${label} must contain two distinct subjects.`);
    return null;
  }

  return [leftSubject, rightSubject];
}

async function readRequiredTextFile(
  filePath: string,
  label: string,
  issues: string[],
): Promise<string | null> {
  try {
    const source = await readFile(filePath, "utf8");
    if (source.trim().length === 0) {
      issues.push(`${label} must not be empty.`);
      return null;
    }

    return source;
  } catch (error) {
    const nodeError = error as NodeJS.ErrnoException;
    if (nodeError.code === "ENOENT") {
      issues.push(`${label} is required.`);
      return null;
    }

    throw error;
  }
}

async function readOptionalTextFile(filePath: string): Promise<string | null> {
  try {
    const source = await readFile(filePath, "utf8");
    return source.trim().length > 0 ? source : null;
  } catch (error) {
    const nodeError = error as NodeJS.ErrnoException;
    if (nodeError.code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

function parseJsonObject(
  source: string,
  label: string,
  issues: string[],
): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(source) as unknown;
    if (!isObject(parsed)) {
      issues.push(`${label} must contain a JSON object.`);
      return null;
    }

    return parsed;
  } catch (error) {
    const jsonError = error as Error;
    issues.push(`${label} must contain valid JSON: ${jsonError.message}`);
    return null;
  }
}

function parseFrontmatterScalar(rawValue: string): string {
  const value = rawValue.trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }

  return value;
}

function extractFrontmatter(
  source: string,
  label: string,
  issues: string[],
): {
  frontmatter: Record<string, unknown>;
  body: string;
} | null {
  const lines = source.split(/\r?\n/);
  if (lines[0] !== "---") {
    issues.push(`${label} must begin with YAML frontmatter.`);
    return null;
  }

  const frontmatter: Record<string, unknown> = {};
  let currentListKey: string | null = null;
  let cursor = 1;

  for (; cursor < lines.length; cursor += 1) {
    const line = lines[cursor];
    if (line === undefined) {
      break;
    }

    if (line === "---") {
      cursor += 1;
      break;
    }

    if (line.trim().length === 0) {
      continue;
    }

    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch) {
      if (!currentListKey) {
        issues.push(`${label} contains a list item without a preceding field.`);
        return null;
      }

      const list = frontmatter[currentListKey];
      if (!Array.isArray(list)) {
        issues.push(`${label} field "${currentListKey}" must be declared as a list.`);
        return null;
      }

      const listValue = listMatch[1];
      if (listValue === undefined) {
        issues.push(`${label} contains an invalid list value.`);
        return null;
      }

      list.push(parseFrontmatterScalar(listValue));
      continue;
    }

    currentListKey = null;
    const fieldMatch = line.match(/^([A-Za-z0-9_-]+):(?:\s+(.*))?$/);
    if (!fieldMatch) {
      issues.push(`${label} contains invalid frontmatter line "${line}".`);
      return null;
    }

    const key = fieldMatch[1];
    const rawValue = fieldMatch[2];
    if (!key) {
      issues.push(`${label} contains an invalid frontmatter field.`);
      return null;
    }

    if (Object.hasOwn(frontmatter, key)) {
      issues.push(`${label} repeats frontmatter field "${key}".`);
      return null;
    }

    if (rawValue === undefined) {
      frontmatter[key] = [];
      currentListKey = key;
      continue;
    }

    frontmatter[key] = parseFrontmatterScalar(rawValue);
  }

  const previousLine = lines[cursor - 1];
  if (cursor === lines.length && previousLine !== "---") {
    issues.push(`${label} must close frontmatter with a terminating --- line.`);
    return null;
  }

  const body = lines.slice(cursor).join("\n").trim();
  if (body.length === 0) {
    issues.push(`${label} must include body content after frontmatter.`);
  }

  return { frontmatter, body };
}

function throwIfIssues(message: string, issues: string[]): void {
  if (issues.length > 0) {
    throw new ContentValidationError(message, issues);
  }
}

function validateDirectoryMetadata<TKind extends DirectoryContentKind>(
  expectedKind: TKind,
  slug: string,
  rawMetadata: Record<string, unknown>,
  context: ValidationContext,
): Extract<DirectoryMetadata, { kind: TKind }> {
  const issues: string[] = [];
  const metadataLabel = `${expectedKind} metadata`;

  const allowedKeys =
    expectedKind === "skill"
      ? skillMetadataKeys
      : expectedKind === "compare"
        ? compareMetadataKeys
        : secondaryMetadataKeys;
  validateMetadataKeys(rawMetadata, allowedKeys, metadataLabel, issues);

  if (rawMetadata.kind !== expectedKind) {
    issues.push(`${metadataLabel} kind must be "${expectedKind}".`);
  }

  validateString(rawMetadata.title, `${metadataLabel}.title`, issues);
  validateSummary(rawMetadata.summary, `${metadataLabel}.summary`, issues);
  const audiences = validateAllowedStringArray<Audience>(
    rawMetadata.audiences,
    `${metadataLabel}.audiences`,
    audienceSet,
    issues,
    { minimumLength: 1, itemLabel: `${metadataLabel}.audiences` },
  );
  const difficulty = validateDifficulty(
    rawMetadata.difficulty,
    `${metadataLabel}.difficulty`,
    issues,
  );
  const tags = validateAllowedStringArray<ContentTag>(
    rawMetadata.tags,
    `${metadataLabel}.tags`,
    tagSet,
    issues,
    { minimumLength: 1, itemLabel: `${metadataLabel}.tags` },
  );
  const prerequisites = validateAllowedStringArray<SkillSlug>(
    rawMetadata.prerequisites,
    `${metadataLabel}.prerequisites`,
    new Set(context.knownSkillSlugs ?? SKILL_SLUGS),
    issues,
    { itemLabel: `${metadataLabel}.prerequisites` },
  );

  if (expectedKind === "skill" && prerequisites.includes(slug as SkillSlug)) {
    issues.push(`${metadataLabel}.prerequisites must not include the skill's own slug.`);
  }

  const related = validateRelatedRefs(
    rawMetadata.related,
    expectedKind,
    slug,
    `${metadataLabel}.related`,
    context,
    issues,
  );

  if (expectedKind === "skill") {
    const templateRefs = validateTemplateRefs(
      rawMetadata.templateRefs,
      `${metadataLabel}.templateRefs`,
      context,
      issues,
    );
    throwIfIssues(`Invalid ${expectedKind} metadata for ${slug}.`, issues);

    return {
      kind: "skill",
      title: rawMetadata.title as string,
      summary: rawMetadata.summary as string,
      audiences,
      difficulty: difficulty as DifficultyLevel,
      tags,
      prerequisites,
      related,
      ...(templateRefs !== undefined ? { templateRefs } : {}),
    } as Extract<DirectoryMetadata, { kind: TKind }>;
  }

  const skills = validateAllowedStringArray<SkillSlug>(
    rawMetadata.skills,
    `${metadataLabel}.skills`,
    new Set(context.knownSkillSlugs ?? SKILL_SLUGS),
    issues,
    { minimumLength: 1, itemLabel: `${metadataLabel}.skills` },
  );

  if (expectedKind === "compare") {
    if (slug.split("-vs-").length !== 2) {
      issues.push(`compare slug "${slug}" must contain exactly one "-vs-" segment.`);
    }

    const subjects = validateSubjects(rawMetadata.subjects, `${metadataLabel}.subjects`, issues);
    throwIfIssues(`Invalid ${expectedKind} metadata for ${slug}.`, issues);

    return {
      kind: "compare",
      title: rawMetadata.title as string,
      summary: rawMetadata.summary as string,
      audiences,
      difficulty: difficulty as DifficultyLevel,
      tags,
      prerequisites,
      related,
      skills,
      subjects: subjects as [string, string],
    } as Extract<DirectoryMetadata, { kind: TKind }>;
  }

  throwIfIssues(`Invalid ${expectedKind} metadata for ${slug}.`, issues);

  return {
    kind: expectedKind,
    title: rawMetadata.title as string,
    summary: rawMetadata.summary as string,
    audiences,
    difficulty: difficulty as DifficultyLevel,
    tags,
    prerequisites,
    related,
    skills,
  } as Extract<DirectoryMetadata, { kind: TKind }>;
}

function validateGlossaryFrontmatterObject(
  slug: string,
  rawFrontmatter: Record<string, unknown>,
  context: ValidationContext,
): GlossaryFrontmatter {
  const issues: string[] = [];
  const label = "glossary frontmatter";

  validateMetadataKeys(rawFrontmatter, glossaryFrontmatterKeys, label, issues);

  if (rawFrontmatter.kind !== "glossary") {
    issues.push(`${label}.kind must be "glossary".`);
  }

  validateString(rawFrontmatter.term, `${label}.term`, issues);
  validateSummary(rawFrontmatter.summary, `${label}.summary`, issues);
  const aliases =
    rawFrontmatter.aliases === undefined
      ? undefined
      : validatePlainStringArray(rawFrontmatter.aliases, `${label}.aliases`, issues);
  const tags =
    rawFrontmatter.tags === undefined
      ? undefined
      : validateAllowedStringArray<ContentTag>(
          rawFrontmatter.tags,
          `${label}.tags`,
          tagSet,
          issues,
          { itemLabel: `${label}.tags` },
        );
  const skills =
    rawFrontmatter.skills === undefined
      ? undefined
      : validateAllowedStringArray<SkillSlug>(
          rawFrontmatter.skills,
          `${label}.skills`,
          new Set(context.knownSkillSlugs ?? SKILL_SLUGS),
          issues,
          { itemLabel: `${label}.skills` },
        );
  const related =
    rawFrontmatter.related === undefined
      ? undefined
      : validateRelatedRefs(
          rawFrontmatter.related,
          "glossary",
          slug,
          `${label}.related`,
          context,
          issues,
        );

  throwIfIssues(`Invalid glossary entry for ${slug}.`, issues);

  const frontmatter: GlossaryFrontmatter = {
    kind: "glossary",
    term: rawFrontmatter.term as string,
    summary: rawFrontmatter.summary as string,
  };

  if (aliases) {
    frontmatter.aliases = aliases;
  }

  if (tags) {
    frontmatter.tags = tags;
  }

  if (skills) {
    frontmatter.skills = skills;
  }

  if (related) {
    frontmatter.related = related;
  }

  return frontmatter;
}

async function validateDirectoryContent<TKind extends DirectoryContentKind>(
  kind: TKind,
  directory: string,
  context: ValidationContext = {},
): Promise<ValidatedDirectoryContent<TKind>> {
  const slug = basename(directory);
  const issues: string[] = [];
  validateSlug(slug, `${kind} slug`, issues);

  const metadataPath = join(directory, "metadata.json");
  const indexPath = join(directory, "index.mdx");
  const skillPath = kind === "skill" ? join(directory, "SKILL.md") : undefined;
  const checklistPath = kind === "skill" ? join(directory, "checklist.mdx") : undefined;

  const metadataSource = await readRequiredTextFile(metadataPath, `${kind} metadata.json`, issues);
  const indexSource = await readRequiredTextFile(indexPath, `${kind} index.mdx`, issues);
  const skillSource = skillPath
    ? await readRequiredTextFile(skillPath, `${kind} SKILL.md`, issues)
    : null;

  if (indexSource && hasMarkdownFrontmatter(indexSource)) {
    issues.push(`${kind} index.mdx must not use frontmatter; metadata belongs in metadata.json.`);
  }

  if (skillSource && hasMarkdownFrontmatter(skillSource)) {
    issues.push(`${kind} SKILL.md must not use frontmatter; metadata belongs in metadata.json.`);
  }

  const metadataObject = metadataSource
    ? parseJsonObject(metadataSource, `${kind} metadata.json`, issues)
    : null;

  throwIfIssues(`Invalid ${kind} directory for ${slug}.`, issues);

  const metadata = validateDirectoryMetadata(
    kind,
    slug,
    metadataObject as Record<string, unknown>,
    context,
  );
  const optionalChecklistSource = checklistPath ? await readOptionalTextFile(checklistPath) : null;

  if (optionalChecklistSource && hasMarkdownFrontmatter(optionalChecklistSource)) {
    throw new ContentValidationError(`Invalid ${kind} directory for ${slug}.`, [
      `${kind} checklist.mdx must not use frontmatter; metadata belongs in metadata.json.`,
    ]);
  }

  return {
    kind,
    slug,
    route: getCanonicalContentRoute(kind, slug),
    directory,
    metadata,
    files: {
      metadataPath,
      indexPath,
      ...(skillPath ? { skillPath } : {}),
      ...(optionalChecklistSource && checklistPath ? { checklistPath } : {}),
    },
  };
}

export function getCanonicalContentRoute(kind: RouteableContentKind, slug: string): string {
  const issues: string[] = [];
  validateSlug(slug, `${kind} slug`, issues);

  if (kind === "compare" && slug.split("-vs-").length !== 2) {
    issues.push(`compare slug "${slug}" must contain exactly one "-vs-" segment.`);
  }

  throwIfIssues(`Invalid ${kind} route input.`, issues);

  return `/${ROUTEABLE_CONTENT_KIND_TO_SEGMENT[kind]}/${slug}`;
}

export function assertNoDuplicateSlugs(entries: readonly SlugDescriptor[]): void {
  const seen = new Map<string, string>();
  const issues: string[] = [];

  for (const entry of entries) {
    validateSlug(entry.slug, `${entry.kind} slug`, issues);
    const key = `${entry.kind}:${entry.slug}`;
    const previousSource = seen.get(key);
    if (previousSource) {
      issues.push(
        `Duplicate slug "${entry.slug}" for ${entry.kind}: ${previousSource} and ${entry.source}.`,
      );
      continue;
    }

    seen.set(key, entry.source);
  }

  throwIfIssues("Duplicate content slugs detected.", issues);
}

export function assertUniqueCanonicalRoutes(entries: readonly SlugDescriptor[]): void {
  const seen = new Map<string, string>();
  const issues: string[] = [];

  for (const entry of entries) {
    const route = getCanonicalContentRoute(entry.kind, entry.slug);
    const previousSource = seen.get(route);
    if (previousSource) {
      issues.push(`Route collision at "${route}": ${previousSource} and ${entry.source}.`);
      continue;
    }

    seen.set(route, entry.source);
  }

  throwIfIssues("Canonical route collisions detected.", issues);
}

async function directoryHasEntries(directory: string): Promise<boolean> {
  const entries = await readdir(directory, { withFileTypes: true });
  return entries.some((entry) => entry.isDirectory() || entry.isFile());
}

export async function listDiscoveredContentRefs(contentDir: string): Promise<ContentRef[]> {
  const refs: ContentRef[] = [];

  for (const [kind, directory] of Object.entries(CONTENT_KIND_TO_DIRECTORY)) {
    if (kind === "root") {
      continue;
    }

    const absoluteDirectory = join(contentDir, directory);
    try {
      const entries = await readdir(absoluteDirectory, { withFileTypes: true });
      if (kind === "glossary") {
        for (const entry of entries) {
          if (!entry.isFile() || extname(entry.name) !== ".mdx") {
            continue;
          }

          const slug = basename(entry.name, ".mdx");
          if (CONTENT_SLUG_REGEX.test(slug)) {
            refs.push(`glossary:${slug}` as ContentRef);
          }
        }

        continue;
      }

      for (const entry of entries) {
        if (!entry.isDirectory() || !CONTENT_SLUG_REGEX.test(entry.name)) {
          continue;
        }

        const directory = join(absoluteDirectory, entry.name);
        if (await directoryHasEntries(directory)) {
          refs.push(`${kind}:${entry.name}` as ContentRef);
        }
      }
    } catch (error) {
      const nodeError = error as NodeJS.ErrnoException;
      if (nodeError.code !== "ENOENT") {
        throw error;
      }
    }
  }

  return refs.sort();
}

export async function listDiscoveredSkillSlugs(contentDir: string): Promise<string[]> {
  const skillsDirectory = join(contentDir, CONTENT_KIND_TO_DIRECTORY.skill);
  const entries = await readdir(skillsDirectory, { withFileTypes: true });
  const discoveredSlugs = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory() && CONTENT_SLUG_REGEX.test(entry.name))
      .map(async (entry) => {
        const directory = join(skillsDirectory, entry.name);
        return (await directoryHasEntries(directory)) ? entry.name : null;
      }),
  );

  return discoveredSlugs.filter((slug): slug is string => slug !== null).sort();
}

export async function validateRootContent(directory: string): Promise<ValidatedRootContent> {
  const issues: string[] = [];
  const required: Record<(typeof ROOT_REQUIRED_FILES)[number], string> = {
    "SKILL.md": join(directory, "SKILL.md"),
    "STYLE_GUIDE.md": join(directory, "STYLE_GUIDE.md"),
  };
  const optional: Partial<Record<(typeof ROOT_OPTIONAL_FILES)[number], string>> = {};

  for (const filename of ROOT_REQUIRED_FILES) {
    await readRequiredTextFile(required[filename], `root ${filename}`, issues);
  }

  for (const filename of ROOT_OPTIONAL_FILES) {
    const filePath = join(directory, filename);
    const source = await readOptionalTextFile(filePath);
    if (source) {
      optional[filename] = filePath;
    }
  }

  throwIfIssues("Invalid root content.", issues);

  return {
    kind: "root",
    directory,
    files: {
      required,
      optional,
    },
  };
}

export async function validateSkillDirectory(
  directory: string,
  context: ValidationContext = {},
): Promise<ValidatedDirectoryContent<"skill">> {
  return validateDirectoryContent("skill", directory, context);
}

export async function validateRecipeDirectory(
  directory: string,
  context: ValidationContext = {},
): Promise<ValidatedDirectoryContent<"recipe">> {
  return validateDirectoryContent("recipe", directory, context);
}

export async function validateChecklistDirectory(
  directory: string,
  context: ValidationContext = {},
): Promise<ValidatedDirectoryContent<"checklist">> {
  return validateDirectoryContent("checklist", directory, context);
}

export async function validateCompareDirectory(
  directory: string,
  context: ValidationContext = {},
): Promise<ValidatedDirectoryContent<"compare">> {
  return validateDirectoryContent("compare", directory, context);
}

export async function validateGlossaryEntry(
  filePath: string,
  context: ValidationContext = {},
): Promise<ValidatedGlossaryEntry> {
  const issues: string[] = [];
  const slug = basename(filePath, extname(filePath));
  validateSlug(slug, "glossary slug", issues);

  const source = await readRequiredTextFile(
    filePath,
    `glossary entry ${basename(filePath)}`,
    issues,
  );
  throwIfIssues(`Invalid glossary entry for ${slug}.`, issues);

  const parsed = extractFrontmatter(
    source as string,
    `glossary entry ${basename(filePath)}`,
    issues,
  );
  throwIfIssues(`Invalid glossary entry for ${slug}.`, issues);

  const frontmatter = validateGlossaryFrontmatterObject(
    slug,
    parsed?.frontmatter as Record<string, unknown>,
    context,
  );

  return {
    kind: "glossary",
    slug,
    route: getCanonicalContentRoute("glossary", slug),
    filePath,
    frontmatter,
    body: parsed?.body ?? "",
  };
}
