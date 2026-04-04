import type { SearchDocument, SearchIndex } from "./build-index.js";
import { prepareRankedQuery, rankSearchDocument, type SearchRankedDocument } from "./rank.js";

export interface SearchQueryOptions {
  limit?: number;
}

export interface SearchResult extends SearchRankedDocument {}

function sortRankedResults(left: SearchRankedDocument, right: SearchRankedDocument): number {
  if (left.score !== right.score) {
    return right.score - left.score;
  }

  return left.document.title.localeCompare(right.document.title);
}

export function querySearchDocuments(
  documents: readonly SearchDocument[],
  query: string,
  options: SearchQueryOptions = {},
): SearchResult[] {
  const rankedQuery = prepareRankedQuery(query);
  if (!rankedQuery) {
    return [];
  }

  const limit = options.limit ?? 20;

  return documents
    .map((document) => rankSearchDocument(document, rankedQuery))
    .filter((result): result is SearchResult => result !== null)
    .sort(sortRankedResults)
    .slice(0, limit);
}

export function querySearchIndex(
  index: SearchIndex,
  query: string,
  options: SearchQueryOptions = {},
): SearchResult[] {
  return querySearchDocuments(index.documents, query, options);
}
