import * as assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";

import { buildGeneratedIndexes, getRepoPaths } from "@tonskills/content-engine";

import { buildLlmsOutputs } from "../../scripts/build-llms.js";
import { buildSearchArtifacts } from "../../scripts/build-search.js";
import { buildSitemapOutput } from "../../scripts/build-sitemap.js";

const repoPaths = getRepoPaths();
const publicDir = join(repoPaths.repoRoot, "apps", "web", "public");

test("llms outputs include discovery routes, canonical content routes, and raw skill endpoints", async () => {
  process.env.TONSKILLS_SITE_URL = "https://tonskills.example";

  await buildGeneratedIndexes(repoPaths);
  await buildSearchArtifacts(repoPaths);
  const outputs = await buildLlmsOutputs(repoPaths);

  assert.match(outputs.llms, /https:\/\/tonskills\.example\/search/);
  assert.match(outputs.llms, /https:\/\/tonskills\.example\/skill\/ton-connect/);
  assert.match(outputs.llms, /https:\/\/tonskills\.example\/skill\/ton-connect\/SKILL\.md/);
  assert.match(outputs.llms, /https:\/\/tonskills\.example\/SKILL\.md/);
  assert.doesNotMatch(outputs.llms, /https:\/\/tonskills\.example\/providers/);
  assert.doesNotMatch(outputs.llms, /https:\/\/tonskills\.example\/changelog/);
  assert.doesNotMatch(outputs.llms, /https:\/\/tonskills\.example\/contributors/);

  const writtenLlms = await readFile(join(publicDir, "llms.txt"), "utf8");
  const writtenLlmsFull = await readFile(join(publicDir, "llms-full.txt"), "utf8");

  assert.equal(writtenLlms, outputs.llms);
  assert.equal(writtenLlmsFull, outputs.llmsFull);
});

test("sitemap output uses the configured base URL and excludes deferred placeholder routes", async () => {
  process.env.TONSKILLS_SITE_URL = "https://tonskills.example";

  await buildGeneratedIndexes(repoPaths);
  const xml = await buildSitemapOutput(repoPaths);
  const writtenXml = await readFile(join(publicDir, "sitemap.xml"), "utf8");

  assert.equal(writtenXml, xml);
  assert.match(xml, /<loc>https:\/\/tonskills\.example\/search<\/loc>/);
  assert.match(xml, /<loc>https:\/\/tonskills\.example\/skill\/ton-connect<\/loc>/);
  assert.match(xml, /<loc>https:\/\/tonskills\.example\/skill\/ton-connect\/SKILL\.md<\/loc>/);
  assert.match(xml, /<loc>https:\/\/tonskills\.example\/SKILL\.md<\/loc>/);
  assert.doesNotMatch(xml, /https:\/\/tonskills\.example\/providers/);
  assert.doesNotMatch(xml, /https:\/\/tonskills\.example\/changelog/);
  assert.doesNotMatch(xml, /https:\/\/tonskills\.example\/contributors/);
  assert.doesNotMatch(xml, /https:\/\/tonskills\.example\/tags\//);
});
