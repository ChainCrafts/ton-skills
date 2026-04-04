import * as assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";

import { getRepoPaths } from "@tonskills/content-engine";
import { CORE_SKILLS, SKILL_SLUGS } from "@tonskills/taxonomy";

test("SKILL_SLUGS mirrors the seeded content/skills directories", async () => {
  const { contentDir } = getRepoPaths();
  const entries = await readdir(join(contentDir, "skills"), { withFileTypes: true });
  const folderSlugs = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  assert.deepEqual(folderSlugs, [...SKILL_SLUGS].sort());
});

test("CORE_SKILLS stays a strict subset of SKILL_SLUGS", () => {
  const skillSet = new Set(SKILL_SLUGS);

  assert.ok(CORE_SKILLS.length < SKILL_SLUGS.length);
  for (const coreSkill of CORE_SKILLS) {
    assert.ok(skillSet.has(coreSkill), `Expected ${coreSkill} to exist in SKILL_SLUGS.`);
  }
});
