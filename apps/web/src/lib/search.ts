import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { getRepoPaths } from "@tonskills/content-engine";
import { querySearchIndex, type SearchIndex, type SearchResult } from "@tonskills/search";
import { cache } from "react";

const repoPaths = getRepoPaths();
const searchIndexPath = join(repoPaths.repoRoot, "data", "search-index", "site-index.json");

export const getSearchIndex = cache(async (): Promise<SearchIndex> => {
  const file = await readFile(searchIndexPath, "utf8");
  return JSON.parse(file) as SearchIndex;
});

export async function searchSite(query: string): Promise<SearchResult[]> {
  const index = await getSearchIndex();
  return querySearchIndex(index, query);
}
