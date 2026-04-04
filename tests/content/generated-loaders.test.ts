import * as assert from "node:assert/strict";
import { test } from "node:test";

import { loadGlossary, loadSkills } from "@tonskills/content-engine";

test("loadSkills returns normalized skill entries with parsed markdown bodies", async () => {
  const skills = await loadSkills();
  const ship = skills.find((entry) => entry.slug === "ship");
  const tonConnect = skills.find((entry) => entry.slug === "ton-connect");

  assert.ok(ship, "Expected the seeded ship skill to exist.");
  assert.ok(tonConnect, "Expected the seeded ton-connect skill to exist.");
  assert.equal(skills.length, 6);
  assert.equal(ship.kind, "skill");
  assert.equal(ship.ref, "skill:ship");
  assert.equal(ship.route, "/skill/ship");
  assert.equal(ship.sourcePaths.directory, "content/skills/ship");
  assert.equal(ship.sourcePaths.metadata, "content/skills/ship/metadata.json");
  assert.equal(ship.sourcePaths.index, "content/skills/ship/index.mdx");
  assert.equal(ship.sourcePaths.skill, "content/skills/ship/SKILL.md");
  assert.equal(ship.sourcePaths.checklist, "content/skills/ship/checklist.mdx");
  assert.ok(ship.index.source.startsWith("# Ship\n"));
  assert.ok(ship.index.plainText.includes("Shipping on TON"));
  assert.deepEqual(
    ship.index.headings.map((heading) => heading.text),
    ["Ship", "What This Skill Covers", "Practical Workflow", "Related Content"],
  );
  assert.ok(ship.skill.plainText.includes("disciplined path to release"));
  assert.ok(ship.checklist, "Expected the seeded ship skill to include checklist content.");
  assert.equal(ship.checklist?.headings[0]?.text, "Ship Checklist");
  assert.equal(tonConnect?.route, "/skill/ton-connect");
  assert.deepEqual(tonConnect?.templateRefs, ["tma-next-ton-connect"]);
  assert.notEqual(tonConnect?.index.source, tonConnect?.skill.source);
  assert.ok(tonConnect?.index.source.includes("Treat wallet connection as product state"));
  assert.ok(tonConnect?.skill.source.includes("Use this skill when a TON app needs a wallet session"));
});

test("loadGlossary returns normalized glossary entries with parsed body content", async () => {
  const glossaryEntries = await loadGlossary();
  const walletV5 = glossaryEntries.find((entry) => entry.slug === "wallet-v5");

  assert.ok(walletV5, "Expected the seeded wallet-v5 glossary entry to exist.");
  assert.equal(walletV5.kind, "glossary");
  assert.equal(walletV5.ref, "glossary:wallet-v5");
  assert.equal(walletV5.route, "/glossary/wallet-v5");
  assert.equal(walletV5.sourcePaths.file, "content/glossary/wallet-v5.mdx");
  assert.deepEqual(walletV5.aliases, ["wallet v5", "wallet-v5"]);
  assert.deepEqual(walletV5.skills, ["wallets"]);
  assert.ok(walletV5.body.plainText.includes("programmable wallet contract family on TON"));
  assert.deepEqual(walletV5.body.headings, []);
});
