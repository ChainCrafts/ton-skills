import * as assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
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

test("markdown example links point to valid examples", async () => {
  const artifacts = await validateContent();
  const entries = [...artifacts.skills, ...artifacts.recipes];

  for (const entry of entries) {
    const kindDir = entry.route.startsWith("/recipes") ? "recipes" : "skills";
    const bodyPath = join(process.cwd(), "content", kindDir, entry.slug, "index.mdx");
    if (!existsSync(bodyPath)) continue;

    const body = readFileSync(bodyPath, "utf-8");
    const matches = body.matchAll(/\/examples#([a-z0-9\-]+)/g);
    for (const match of matches) {
      if (match[1]) {
        const examplePath = join(process.cwd(), "examples", match[1]);
        assert.ok(existsSync(examplePath), `Expected example path ${examplePath} to exist for link ${match[0]}`);
      }
    }
  }
});
