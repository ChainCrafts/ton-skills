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

  assert.equal(skills.length, 9);
  assert.equal(recipes.length, 5);
  assert.equal(checklists.length, 5);
  assert.equal(compareEntries.length, 3);
  assert.equal(glossaryEntries.length, 10);
});
