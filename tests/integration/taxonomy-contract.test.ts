import * as assert from "node:assert/strict";
import { test } from "node:test";

import { getRepoPaths, listDiscoveredSkillSlugs } from "@tonskills/content-engine";
import { CORE_SKILLS, SKILL_SLUGS } from "@tonskills/taxonomy";

test("SKILL_SLUGS mirrors the seeded non-empty content/skills directories", async () => {
  const { contentDir } = getRepoPaths();
  const folderSlugs = await listDiscoveredSkillSlugs(contentDir);

  for (const exp of ["wallets", "ton-connect", "telegram-mini-apps", "contracts", "jettons", "security"]) {
    assert.ok(folderSlugs.includes(exp), `Expected folderSlugs to include ${exp}`);
  }
  assert.deepEqual(folderSlugs, [...SKILL_SLUGS].sort());
});

test("CORE_SKILLS stays a strict subset of SKILL_SLUGS", () => {
  const skillSet = new Set(SKILL_SLUGS);

  assert.ok(CORE_SKILLS.length < SKILL_SLUGS.length);
  for (const coreSkill of CORE_SKILLS) {
    assert.ok(skillSet.has(coreSkill), `Expected ${coreSkill} to exist in SKILL_SLUGS.`);
  }
});
