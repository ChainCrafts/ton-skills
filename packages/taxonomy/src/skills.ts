export const SKILL_SLUGS = [
  "agentic-wallets",
  "analytics",
  "apis-rpcs",
  "audit",
  "blueprint",
  "cells",
  "contracts",
  "explorers",
  "from-ethereum",
  "frontend-ux",
  "indexing",
  "jettons",
  "mcp",
  "messages",
  "nfts",
  "payments",
  "qa",
  "sandbox",
  "security",
  "sharding",
  "ship",
  "tact",
  "telegram-mini-apps",
  "telegram-ui",
  "testing",
  "tolk",
  "ton-connect",
  "ton-dns",
  "traces",
  "wallet-v5",
  "walletkit",
  "wallets",
  "why-ton",
] as const;

export type SkillSlug = (typeof SKILL_SLUGS)[number];

export const CORE_SKILLS = [
  "wallets",
  "ton-connect",
  "payments",
  "jettons",
  "telegram-mini-apps",
  "messages",
  "sandbox",
  "testing",
  "security",
  "sharding",
] as const satisfies readonly SkillSlug[];

export type CoreSkill = (typeof CORE_SKILLS)[number];

const skillSlugSet = new Set<string>(SKILL_SLUGS);
const invalidCoreSkills = CORE_SKILLS.filter((skill) => !skillSlugSet.has(skill));

if (invalidCoreSkills.length > 0) {
  throw new Error(
    `CORE_SKILLS must stay within SKILL_SLUGS. Invalid entries: ${invalidCoreSkills.join(", ")}`,
  );
}

if (CORE_SKILLS.length >= SKILL_SLUGS.length) {
  throw new Error("CORE_SKILLS must remain a strict subset of SKILL_SLUGS.");
}
