import * as assert from "node:assert/strict";
import { test } from "node:test";

import { buildContentManifest } from "@tonskills/content-engine";

test("buildContentManifest writes to data/generated and preserves top-level content collections", async () => {
  const manifest = await buildContentManifest();

  assert.equal(manifest.generatedFile, "data/generated/content-manifest.json");
  assert.ok(manifest.collections.length > 0);
  assert.ok(manifest.collections.some((collection) => collection.name === "skills"));
  assert.ok(manifest.collections.some((collection) => collection.name === "recipes"));
  assert.ok(manifest.taxonomy.skills > 0);
});
