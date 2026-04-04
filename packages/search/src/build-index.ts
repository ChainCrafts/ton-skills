import type {
  GeneratedChecklist,
  GeneratedCompare,
  GeneratedGlossaryEntry,
  GeneratedRecipe,
  GeneratedRouteableContent,
  GeneratedSkill,
} from "@tonskills/content-engine";

import { expandNormalizedToken } from "./synonyms.js";
import type { SearchKind } from "./ton-taxonomy.js";

export interface SearchDocument {
  ref: string;
  kind: SearchKind;
  slug: string;
  route: string;
  title: string;
  summary: string;
  tags: string[];
  aliases?: string[];
  bodyText: string;
  normalizedSlug: string;
  normalizedTitle: string;
  normalizedSummary: string;
  normalizedTags: string[];
  normalizedAliases?: string[];
  normalizedBodyText: string;
  exactTokens: string[];
  prefixTokens: string[];
  bodyTokens: string[];
}

export interface SearchIndex {
  documents: SearchDocument[];
}

export interface SearchCollections {
  skills: GeneratedSkill[];
  recipes: GeneratedRecipe[];
  checklists: GeneratedChecklist[];
  compare: GeneratedCompare[];
  glossary: GeneratedGlossaryEntry[];
}

function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, " ")
    .trim()
    .replaceAll(/\s+/g, " ");
}

function tokenizeNormalizedText(value: string): string[] {
  if (value.length === 0) {
    return [];
  }

  return value.split(" ");
}

function collectExpandedTokens(values: readonly string[]): string[] {
  const tokens = new Set<string>();

  for (const value of values) {
    const normalizedValue = normalizeSearchText(value);
    if (normalizedValue.length === 0) {
      continue;
    }

    tokens.add(normalizedValue);
    for (const token of tokenizeNormalizedText(normalizedValue)) {
      for (const candidate of expandNormalizedToken(token)) {
        tokens.add(candidate);
      }
    }
  }

  return [...tokens].sort((left, right) => left.localeCompare(right));
}

function collectPrefixTokens(values: readonly string[]): string[] {
  const tokens = new Set<string>();

  for (const value of values) {
    const normalizedValue = normalizeSearchText(value);
    if (normalizedValue.length === 0) {
      continue;
    }

    tokens.add(normalizedValue);
    for (const token of tokenizeNormalizedText(normalizedValue)) {
      for (const candidate of expandNormalizedToken(token)) {
        tokens.add(candidate);
      }
    }
  }

  return [...tokens].sort((left, right) => left.localeCompare(right));
}

function getRouteableTitle(entry: GeneratedRouteableContent): string {
  return "term" in entry ? entry.term : entry.title;
}

function getRouteableAliases(entry: GeneratedRouteableContent): string[] | undefined {
  return "aliases" in entry && entry.aliases.length > 0 ? [...entry.aliases] : undefined;
}

function getRouteableBodyText(entry: GeneratedRouteableContent): string {
  return "body" in entry ? entry.body.plainText : entry.index.plainText;
}

export function createSearchDocument(entry: GeneratedRouteableContent): SearchDocument {
  const title = getRouteableTitle(entry);
  const aliases = getRouteableAliases(entry);
  const bodyText = getRouteableBodyText(entry);
  const normalizedSlug = normalizeSearchText(entry.slug);
  const normalizedTitle = normalizeSearchText(title);
  const normalizedSummary = normalizeSearchText(entry.summary);
  const normalizedTags = entry.tags.map((tag) => normalizeSearchText(tag));
  const normalizedAliases = aliases?.map((alias) => normalizeSearchText(alias));
  const normalizedBodyText = normalizeSearchText(bodyText);

  return {
    ref: entry.ref,
    kind: entry.kind,
    slug: entry.slug,
    route: entry.route,
    title,
    summary: entry.summary,
    tags: [...entry.tags].sort((left, right) => left.localeCompare(right)),
    ...(aliases ? { aliases: [...aliases].sort((left, right) => left.localeCompare(right)) } : {}),
    bodyText,
    normalizedSlug,
    normalizedTitle,
    normalizedSummary,
    normalizedTags,
    ...(normalizedAliases ? { normalizedAliases } : {}),
    normalizedBodyText,
    exactTokens: collectExpandedTokens([title, entry.summary, ...entry.tags, ...(aliases ?? [])]),
    prefixTokens: collectPrefixTokens([entry.slug, title]),
    bodyTokens: collectExpandedTokens([bodyText]),
  };
}

export function buildSearchDocuments(collections: SearchCollections): SearchDocument[] {
  return [
    ...collections.skills,
    ...collections.recipes,
    ...collections.checklists,
    ...collections.compare,
    ...collections.glossary,
  ]
    .map((entry) => createSearchDocument(entry))
    .sort((left, right) => left.title.localeCompare(right.title));
}

export function buildSearchIndex(collections: SearchCollections): SearchIndex;
export function buildSearchIndex(documents: SearchDocument[]): SearchIndex;
export function buildSearchIndex(
  input: SearchCollections | SearchDocument[],
): SearchIndex {
  const documents = Array.isArray(input) ? input : buildSearchDocuments(input);
  return {
    documents: [...documents].sort((left, right) => left.title.localeCompare(right.title)),
  };
}

export { normalizeSearchText, tokenizeNormalizedText };
