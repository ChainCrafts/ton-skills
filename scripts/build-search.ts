import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { getRepoPaths, type RepoPaths } from "@tonskills/content-engine";
import { buildSearchIndex, type SearchIndex } from "@tonskills/search";

import { buildPublicSiteManifest } from "./lib/public-site.js";

function serializeJson(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export async function buildSearchArtifacts(
  repoPaths: RepoPaths = getRepoPaths(),
): Promise<SearchIndex> {
  const manifest = await buildPublicSiteManifest(repoPaths);
  const outputDir = join(repoPaths.repoRoot, "data", "search-index");
  const outputPath = join(outputDir, "site-index.json");
  const searchIndex = buildSearchIndex(manifest.searchDocuments);

  await mkdir(outputDir, { recursive: true });
  await writeFile(outputPath, serializeJson(searchIndex), "utf8");

  return searchIndex;
}

async function main() {
  const searchIndex = await buildSearchArtifacts();
  console.log(`Wrote ${searchIndex.documents.length} search documents to data/search-index/site-index.json.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  });
}
