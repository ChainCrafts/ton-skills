import * as assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";

import { buildGeneratedIndexes, getRepoPaths } from "@tonskills/content-engine";
import { querySearchIndex, type SearchIndex } from "@tonskills/search";

import { buildSearchArtifacts } from "../../scripts/build-search.js";

const repoPaths = getRepoPaths();
const searchIndexPath = join(repoPaths.repoRoot, "data", "search-index", "site-index.json");

test("buildSearchArtifacts produces a deterministic site index for routeable content", async () => {
  await buildGeneratedIndexes(repoPaths);

  const firstIndex = await buildSearchArtifacts(repoPaths);
  const firstOutput = await readFile(searchIndexPath, "utf8");
  const secondIndex = await buildSearchArtifacts(repoPaths);
  const secondOutput = await readFile(searchIndexPath, "utf8");

  assert.equal(firstOutput, secondOutput);
  assert.deepEqual(firstIndex, secondIndex);
  assert.ok(firstIndex.documents.length > 0);
});

test("search ranks exact slug, exact title, exact tag, and body matches in the expected order", async () => {
  await buildGeneratedIndexes(repoPaths);
  const index = await buildSearchArtifacts(repoPaths);

  assert.equal(querySearchIndex(index, "ton-connect")[0]?.document.slug, "ton-connect");
  assert.equal(querySearchIndex(index, "TON Connect")[0]?.document.slug, "ton-connect");

  const exactTagQuery = index.documents.find((document) => document.tags.length > 0)?.tags[0];
  if (!exactTagQuery) {
    throw new Error("Expected at least one tagged document in the search corpus.");
  }
  const walletResults = querySearchIndex(index, exactTagQuery);
  const expectedFirstWalletTitle = [...index.documents]
    .filter((document) => document.tags.includes(exactTagQuery))
    .map((document) => document.title)
    .sort((left, right) => left.localeCompare(right))[0];
  assert.equal(walletResults[0]?.document.title, expectedFirstWalletTitle);
  assert.equal(walletResults[0]?.matchKind, "exact-tag");

  const bodyResult = querySearchIndex(index, "prestige")[0];
  assert.equal(bodyResult?.document.slug, "apis-rpcs");
  assert.equal(bodyResult?.matchKind, "body-match");
});

test("site search index only includes routeable content collections", async () => {
  await buildGeneratedIndexes(repoPaths);
  await buildSearchArtifacts(repoPaths);
  const index = JSON.parse(await readFile(searchIndexPath, "utf8")) as SearchIndex;
  const kinds = new Set(index.documents.map((document) => document.kind));

  assert.deepEqual(
    [...kinds].sort((left, right) => left.localeCompare(right)),
    ["checklist", "compare", "glossary", "recipe", "skill"],
  );
});
