import * as assert from "node:assert/strict";
import { test } from "node:test";

import { validateContent } from "@tonskills/content-engine";
import { CORE_SKILLS } from "@tonskills/taxonomy";

test("launch content relationships resolve and the graph stays meaningfully connected", async () => {
  const artifacts = await validateContent();
  const entries = [
    ...artifacts.skills,
    ...artifacts.recipes,
    ...artifacts.checklists,
    ...artifacts.compare,
    ...artifacts.glossary,
  ];
  const knownRefs = new Set(entries.map((entry) => entry.ref));

  for (const entry of entries) {
    if ("related" in entry) {
      for (const ref of entry.related) {
        assert.ok(knownRefs.has(ref), `Expected ${entry.ref} related ref ${ref} to resolve.`);
      }
    }

    assert.ok(
      (artifacts.relationships.outbound[entry.ref] ?? []).length > 0,
      `Expected ${entry.ref} to have outbound relationships.`,
    );
    assert.ok(
      (artifacts.relationships.inbound[entry.ref] ?? []).length > 0,
      `Expected ${entry.ref} to have inbound relationships.`,
    );
  }

  const coreSkills = artifacts.skills.filter((skill) =>
    CORE_SKILLS.includes(skill.slug as (typeof CORE_SKILLS)[number]),
  );
  for (const skill of coreSkills) {
    const secondaryDocs = skill.related.filter(
      (ref) =>
        ref.startsWith("recipe:") || ref.startsWith("checklist:") || ref.startsWith("compare:"),
    );
    const glossaryRefs = skill.related.filter((ref) => ref.startsWith("glossary:"));

    assert.ok(
      secondaryDocs.length >= 2,
      `Expected ${skill.ref} to link to at least two secondary documents.`,
    );
    assert.ok(
      glossaryRefs.length >= 1,
      `Expected ${skill.ref} to link to at least one glossary entry.`,
    );
  }
});
