import type { SearchDocument } from "./build-index.js";
import { tokenizeNormalizedText } from "./build-index.js";
import { expandNormalizedToken } from "./synonyms.js";

export type SearchMatchKind =
  | "exact-slug"
  | "exact-title"
  | "exact-tag"
  | "exact-alias"
  | "prefix"
  | "token-match"
  | "body-match";

export interface SearchRankedDocument {
  document: SearchDocument;
  score: number;
  matchKind: SearchMatchKind;
  excerpt: string;
}

export interface RankedQuery {
  normalizedQuery: string;
  expandedTokens: string[];
}

const MATCH_SCORES: Record<SearchMatchKind, number> = {
  "exact-slug": 700,
  "exact-title": 600,
  "exact-tag": 500,
  "exact-alias": 400,
  prefix: 300,
  "token-match": 200,
  "body-match": 100,
};

function expandQueryTokens(normalizedQuery: string): string[] {
  const tokens = new Set<string>();

  for (const token of tokenizeNormalizedText(normalizedQuery)) {
    for (const candidate of expandNormalizedToken(token)) {
      tokens.add(candidate);
    }
  }

  return [...tokens].sort((left, right) => left.localeCompare(right));
}

export function prepareRankedQuery(query: string): RankedQuery | null {
  const normalizedQuery = query.trim().toLowerCase().replaceAll(/[^a-z0-9]+/g, " ").trim().replaceAll(/\s+/g, " ");
  if (normalizedQuery.length === 0) {
    return null;
  }

  return {
    normalizedQuery,
    expandedTokens: expandQueryTokens(normalizedQuery),
  };
}

function createBodyExcerpt(document: SearchDocument, normalizedQuery: string): string {
  if (document.summary.length > 0) {
    return document.summary;
  }

  const originalBody = document.bodyText.replaceAll(/\s+/g, " ").trim();
  const queryIndex = originalBody.toLowerCase().indexOf(normalizedQuery);
  if (queryIndex === -1) {
    return originalBody.slice(0, 180).trim();
  }

  const wordStart = Math.max(0, queryIndex - 64);
  const wordEnd = Math.min(originalBody.length, queryIndex + normalizedQuery.length + 80);
  const snippet = originalBody.slice(wordStart, wordEnd).trim();
  return `${wordStart > 0 ? "..." : ""}${snippet}${wordEnd < originalBody.length ? "..." : ""}`;
}

function includesAllTokens(haystack: readonly string[], tokens: readonly string[]): boolean {
  return tokens.every((token) => haystack.includes(token));
}

function hasPrefixMatch(document: SearchDocument, normalizedQuery: string): boolean {
  if (
    document.normalizedSlug.startsWith(normalizedQuery) ||
    document.normalizedTitle.startsWith(normalizedQuery)
  ) {
    return true;
  }

  return document.prefixTokens.some((token) => token.startsWith(normalizedQuery));
}

export function rankSearchDocument(
  document: SearchDocument,
  rankedQuery: RankedQuery,
): SearchRankedDocument | null {
  if (document.normalizedSlug === rankedQuery.normalizedQuery) {
    return {
      document,
      score: MATCH_SCORES["exact-slug"],
      matchKind: "exact-slug",
      excerpt: document.summary,
    };
  }

  if (document.normalizedTitle === rankedQuery.normalizedQuery) {
    return {
      document,
      score: MATCH_SCORES["exact-title"],
      matchKind: "exact-title",
      excerpt: document.summary,
    };
  }

  if (document.normalizedTags.includes(rankedQuery.normalizedQuery)) {
    return {
      document,
      score: MATCH_SCORES["exact-tag"],
      matchKind: "exact-tag",
      excerpt: document.summary,
    };
  }

  if (document.normalizedAliases?.includes(rankedQuery.normalizedQuery)) {
    return {
      document,
      score: MATCH_SCORES["exact-alias"],
      matchKind: "exact-alias",
      excerpt: document.summary,
    };
  }

  if (hasPrefixMatch(document, rankedQuery.normalizedQuery)) {
    return {
      document,
      score: MATCH_SCORES.prefix,
      matchKind: "prefix",
      excerpt: document.summary,
    };
  }

  if (includesAllTokens(document.exactTokens, rankedQuery.expandedTokens)) {
    return {
      document,
      score: MATCH_SCORES["token-match"],
      matchKind: "token-match",
      excerpt: document.summary,
    };
  }

  if (
    document.normalizedBodyText.includes(rankedQuery.normalizedQuery) ||
    includesAllTokens(document.bodyTokens, rankedQuery.expandedTokens)
  ) {
    return {
      document,
      score: MATCH_SCORES["body-match"],
      matchKind: "body-match",
      excerpt: createBodyExcerpt(document, rankedQuery.normalizedQuery),
    };
  }

  return null;
}
