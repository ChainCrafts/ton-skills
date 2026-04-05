import * as assert from "node:assert/strict";
import { test } from "node:test";

import {
  loadChecklists,
  loadCompare,
  loadGlossary,
  loadRecipes,
  loadSkills,
} from "@tonskills/content-engine";

test("loadSkills returns normalized skill entries with parsed markdown bodies", async () => {
  const skills = await loadSkills();
  const ship = skills.find((entry) => entry.slug === "ship");
  const tonConnect = skills.find((entry) => entry.slug === "ton-connect");
  const telegramMiniApps = skills.find((entry) => entry.slug === "telegram-mini-apps");
  const fromEthereum = skills.find((entry) => entry.slug === "from-ethereum");
  const apisAndRpcs = skills.find((entry) => entry.slug === "apis-rpcs");
  const explorers = skills.find((entry) => entry.slug === "explorers");
  const contracts = skills.find((entry) => entry.slug === "contracts");
  const jettons = skills.find((entry) => entry.slug === "jettons");
  const security = skills.find((entry) => entry.slug === "security");

  assert.ok(ship, "Expected the seeded ship skill to exist.");
  assert.ok(tonConnect, "Expected the seeded ton-connect skill to exist.");
  assert.ok(telegramMiniApps, "Expected the seeded telegram-mini-apps skill to exist.");
  assert.ok(fromEthereum, "Expected the from-ethereum skill to exist.");
  assert.ok(apisAndRpcs, "Expected the apis-rpcs skill to exist.");
  assert.ok(explorers, "Expected the explorers skill to exist.");
  assert.ok(contracts, "Expected the contracts skill to exist.");
  assert.ok(jettons, "Expected the jettons skill to exist.");
  assert.ok(security, "Expected the security skill to exist.");
  assert.ok(skills.length >= 12, "Expected at least 12 skills");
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
  assert.deepEqual(telegramMiniApps?.templateRefs, ["tma-next-ton-connect"]);
  assert.notEqual(tonConnect?.index.source, tonConnect?.skill.source);
  assert.ok(tonConnect?.index.source.includes("Treat wallet connection as product state"));
  assert.ok(tonConnect?.skill.source.includes("Use this skill when a TON app needs a wallet session"));
  assert.equal(fromEthereum?.route, "/skill/from-ethereum");
  assert.ok(fromEthereum?.skill.source.includes("Use this skill when Ethereum habits are distorting"));
  assert.equal(apisAndRpcs?.route, "/skill/apis-rpcs");
  assert.ok(apisAndRpcs?.index.source.includes("TON product teams usually fail at infrastructure selection"));
  assert.equal(explorers?.route, "/skill/explorers");
  assert.ok(explorers?.index.source.includes("Explorers are where TON teams go when a flow feels wrong"));
});

test("loadRecipes, loadChecklists, and loadCompare return the authored launch collections", async () => {
  const [recipes, checklists, compareEntries] = await Promise.all([
    loadRecipes(),
    loadChecklists(),
    loadCompare(),
  ]);

  const acceptTonPayment = recipes.find((entry) => entry.slug === "accept-ton-payment");
  const acceptJettonPayment = recipes.find((entry) => entry.slug === "accept-jetton-payment");
  const indexContractEvents = recipes.find((entry) => entry.slug === "index-contract-events");
  const tonConnectIntegration = checklists.find((entry) => entry.slug === "ton-connect-integration");
  const securityReview = checklists.find((entry) => entry.slug === "security-review");
  const tonVsEthereum = compareEntries.find((entry) => entry.slug === "ton-vs-ethereum");
  const walletV5VsHighload = compareEntries.find((entry) => entry.slug === "wallet-v5-vs-highload-v3");

  assert.ok(recipes.length >= 8, "Expected at least 8 recipes");
  assert.ok(checklists.length >= 7, "Expected at least 7 checklists");
  assert.ok(compareEntries.length >= 4, "Expected at least 4 compare entries");
  assert.equal(acceptTonPayment?.route, "/recipes/accept-ton-payment");
  assert.ok(acceptTonPayment?.index.source.includes("Use this recipe when a user needs to approve"));
  assert.equal(tonConnectIntegration?.route, "/checklists/ton-connect-integration");
  assert.ok(tonConnectIntegration?.index.source.includes("Use this checklist before release"));
  assert.ok(acceptJettonPayment, "Expected the accept-jetton-payment recipe to exist.");
  assert.deepEqual(acceptJettonPayment?.skills, ["jettons", "payments"]);
  assert.ok(indexContractEvents, "Expected the index-contract-events recipe to exist.");
  assert.deepEqual(indexContractEvents?.skills, ["apis-rpcs", "contracts", "indexing"]);
  assert.ok(securityReview, "Expected the security-review checklist to exist.");
  assert.ok(securityReview?.skills.includes("security"));
  assert.equal(tonVsEthereum?.route, "/compare/ton-vs-ethereum");
  assert.deepEqual(tonVsEthereum?.subjects, ["TON", "Ethereum"]);
  assert.ok(walletV5VsHighload, "Expected the wallet-v5-vs-highload-v3 compare to exist.");
  assert.deepEqual(walletV5VsHighload?.subjects, ["Wallet V5", "Highload V3"]);
});

test("loadGlossary returns normalized glossary entries with parsed body content", async () => {
  const glossaryEntries = await loadGlossary();
  const walletV5 = glossaryEntries.find((entry) => entry.slug === "wallet-v5");
  const liteClient = glossaryEntries.find((entry) => entry.slug === "lite-client");

  assert.ok(walletV5, "Expected the seeded wallet-v5 glossary entry to exist.");
  assert.ok(liteClient, "Expected the seeded lite-client glossary entry to exist.");
  assert.ok(glossaryEntries.length >= 10, "Expected at least 10 glossary entries");
  assert.equal(walletV5.kind, "glossary");
  assert.equal(walletV5.ref, "glossary:wallet-v5");
  assert.equal(walletV5.route, "/glossary/wallet-v5");
  assert.equal(walletV5.sourcePaths.file, "content/glossary/wallet-v5.mdx");
  assert.deepEqual(walletV5.aliases, ["wallet v5", "wallet-v5"]);
  assert.deepEqual(walletV5.skills, ["payments", "wallets"]);
  assert.ok(walletV5.body.plainText.includes("programmable wallet contract family on TON"));
  assert.deepEqual(walletV5.body.headings, []);
  assert.equal(liteClient?.route, "/glossary/lite-client");
  assert.deepEqual(liteClient?.aliases, ["lite client", "lite-client"]);
  assert.deepEqual(liteClient?.related, [
    "compare:lite-client-vs-api-provider",
    "glossary:api-provider",
    "skill:apis-rpcs",
    "skill:explorers",
  ]);
});
