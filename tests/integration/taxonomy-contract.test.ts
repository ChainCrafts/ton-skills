import * as assert from "node:assert/strict";
import { test } from "node:test";

import { getRepoPaths, listDiscoveredSkillSlugs } from "@tonskills/content-engine";
import { CORE_SKILLS, SKILL_SLUGS } from "@tonskills/taxonomy";

test("SKILL_SLUGS mirrors the seeded non-empty content/skills directories", async () => {
  const { contentDir } = getRepoPaths();
  const folderSlugs = await listDiscoveredSkillSlugs(contentDir);

  assert.deepEqual(folderSlugs, [
    "apis-rpcs",
    "explorers",
    "from-ethereum",
    "messages",
    "payments",
    "ship",
    "telegram-mini-apps",
    "ton-connect",
    "wallets",
  ]);
  assert.deepEqual(folderSlugs, [...SKILL_SLUGS].sort());
});

test("CORE_SKILLS stays a strict subset of SKILL_SLUGS", () => {
  const skillSet = new Set(SKILL_SLUGS);

  assert.ok(CORE_SKILLS.length < SKILL_SLUGS.length);
  for (const coreSkill of CORE_SKILLS) {
    assert.ok(skillSet.has(coreSkill), `Expected ${coreSkill} to exist in SKILL_SLUGS.`);
  }
});
