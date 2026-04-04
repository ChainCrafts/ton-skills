import * as assert from "node:assert/strict";
import { test } from "node:test";

import { buildContentManifest } from "@tonskills/content-engine";
import { SKILL_SLUGS } from "@tonskills/taxonomy";

test("buildContentManifest writes to data/generated and preserves top-level content collections", async () => {
  const manifest = await buildContentManifest();

  assert.equal(manifest.generatedFile, "data/generated/content-manifest.json");
  assert.deepEqual(
    manifest.collections.map((collection) => collection.name),
    ["root", "skills", "recipes", "checklists", "compare", "glossary"],
  );
  assert.equal(manifest.taxonomy.skills, SKILL_SLUGS.length);
  assert.ok(manifest.generatedFiles.includes("data/generated/skills.json"));
  assert.equal("generatedAt" in manifest, false);
});
