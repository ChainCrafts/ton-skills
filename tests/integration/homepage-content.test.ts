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

  assert.ok(skills.length >= 9, "Expected at least 9 skills");
  assert.ok(recipes.length >= 5, "Expected at least 5 recipes");
  assert.ok(checklists.length >= 5, "Expected at least 5 checklists");
  assert.ok(compareEntries.length >= 3, "Expected at least 3 compare entries");
  assert.ok(glossaryEntries.length >= 10, "Expected at least 10 glossary entries");
});
