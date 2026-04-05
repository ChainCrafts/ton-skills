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
  assert.ok(walletResults[0]?.document.tags.includes(exactTagQuery));
  assert.ok(["exact-slug", "exact-tag", "exact-title"].includes(walletResults[0]?.matchKind as string));

  const bodyResult = querySearchIndex(index, "prestige")[0];
  assert.equal(bodyResult?.document.slug, "apis-rpcs");
  assert.equal(bodyResult?.matchKind, "body-match");

  const jettonResults = querySearchIndex(index, "jetton");
  assert.ok(
    jettonResults.some((r) => r.document.slug === "accept-jetton-payment"),
    "Expected accept-jetton-payment to appear in jetton search results",
  );

  const indexEventResults = querySearchIndex(index, "index-contract-events");
  assert.ok(
    indexEventResults.some((r) => r.document.slug === "index-contract-events"),
    "Expected index-contract-events recipe to appear in search results",
  );

  const securityResults = querySearchIndex(index, "security");
  assert.ok(
    securityResults.some((r) => r.document.slug === "security-review"),
    "Expected security-review checklist to appear in security search results",
  );

  const paymentReviewResults = querySearchIndex(index, "payment flow");
  assert.ok(
    paymentReviewResults.some((r) => r.document.slug === "payment-flow-review"),
    "Expected payment-flow-review checklist to appear in payment flow search results",
  );

  const verifyTransactionResults = querySearchIndex(index, "verify transaction");
  assert.ok(
    verifyTransactionResults.some((r) => r.document.slug === "verify-transaction-flow"),
    "Expected verify-transaction-flow recipe to appear in search results",
  );

  const indexingResults = querySearchIndex(index, "indexing");
  assert.ok(
    indexingResults.some((r) => r.document.slug === "indexing"),
    "Expected indexing skill to appear in indexing search results",
  );

  const queryIdResults = querySearchIndex(index, "query id");
  assert.ok(
    queryIdResults.some((r) => ["indexing", "verify-transaction-flow", "index-contract-events"].includes(r.document.slug)),
    "Expected query id to yield relevant indexing or verification docs",
  );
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
