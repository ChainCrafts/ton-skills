import * as assert from "node:assert/strict";
import { test } from "node:test";

import {
  loadChecklists,
  loadCompare,
  loadGlossary,
  loadRecipes,
  loadSkills,
} from "@tonskills/content-engine";

test("homepage content sources are all populated for the launch slice", async () => {
  const [skills, recipes, checklists, compareEntries, glossaryEntries] = await Promise.all([
    loadSkills(),
    loadRecipes(),
    loadChecklists(),
    loadCompare(),
    loadGlossary(),
  ]);

  assert.ok(skills.length >= 13, "Expected at least 13 skills");
  assert.ok(recipes.length >= 8, "Expected at least 8 recipes");
  assert.ok(checklists.length >= 7, "Expected at least 7 checklists");
  assert.ok(compareEntries.length >= 4, "Expected at least 4 compare entries");
  assert.ok(glossaryEntries.length >= 10, "Expected at least 10 glossary entries");
});
