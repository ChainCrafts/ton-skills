import type { Audience, ContentTag, DifficultyLevel, SkillSlug } from "@tonskills/taxonomy";

import type { ParsedMarkdownDocument } from "./parsers/parse-markdown.js";
import type {
  ContentRef,
  DirectoryContentKind,
  RouteableContentKind,
  ValidatedRootContent,
} from "./schema/content-schema.js";

export interface CollectionSummary {
  name: string;
  directory: string;
  fileCount: number;
}

export interface ContentManifest {
  sourceRoot: string;
  generatedFile: string;
  generatedFiles: string[];
  collections: CollectionSummary[];
  taxonomy: {
    skills: number;
    tags: number;
    difficulties: number;
  };
}

export interface GeneratedDirectorySourcePaths {
  directory: string;
  metadata: string;
  index: string;
  skill?: string;
  checklist?: string;
}

export interface GeneratedGlossarySourcePaths {
  file: string;
}

export interface GeneratedContentBase<TKind extends RouteableContentKind> {
  kind: TKind;
  slug: string;
  ref: ContentRef;
  route: string;
}

export interface GeneratedDirectoryContentBase<TKind extends DirectoryContentKind>
  extends GeneratedContentBase<TKind> {
  title: string;
  summary: string;
  audiences: Audience[];
  difficulty: DifficultyLevel;
  tags: ContentTag[];
  prerequisites: SkillSlug[];
  related: ContentRef[];
  index: ParsedMarkdownDocument;
  sourcePaths: GeneratedDirectorySourcePaths;
}

export interface GeneratedSkill extends GeneratedDirectoryContentBase<"skill"> {
  templateRefs?: string[];
  skill: ParsedMarkdownDocument;
  checklist?: ParsedMarkdownDocument;
}

export interface GeneratedRecipe extends GeneratedDirectoryContentBase<"recipe"> {
  skills: SkillSlug[];
}

export interface GeneratedChecklist extends GeneratedDirectoryContentBase<"checklist"> {
  skills: SkillSlug[];
}

export interface GeneratedCompare extends GeneratedDirectoryContentBase<"compare"> {
  skills: SkillSlug[];
  subjects: [string, string];
}

export interface GeneratedGlossaryEntry extends GeneratedContentBase<"glossary"> {
  term: string;
  summary: string;
  aliases: string[];
  tags: ContentTag[];
  skills: SkillSlug[];
  related: ContentRef[];
  body: ParsedMarkdownDocument;
  sourcePaths: GeneratedGlossarySourcePaths;
}

export interface GeneratedRelationshipsIndex {
  outbound: Record<string, ContentRef[]>;
  inbound: Record<string, ContentRef[]>;
}

export type GeneratedTagIndex = Record<ContentTag, ContentRef[]>;

export interface GeneratedGlossaryIndex {
  entries: GeneratedGlossaryEntry[];
  lookup: Record<string, ContentRef>;
}

export interface GeneratedContentArtifacts {
  root: ValidatedRootContent;
  manifest: ContentManifest;
  skills: GeneratedSkill[];
  recipes: GeneratedRecipe[];
  checklists: GeneratedChecklist[];
  compare: GeneratedCompare[];
  glossary: GeneratedGlossaryEntry[];
  relationships: GeneratedRelationshipsIndex;
  tagIndex: GeneratedTagIndex;
  glossaryIndex: GeneratedGlossaryIndex;
}

export type GeneratedRouteableContent =
  | GeneratedSkill
  | GeneratedRecipe
  | GeneratedChecklist
  | GeneratedCompare
  | GeneratedGlossaryEntry;
