export const SKILL_SLUGS = [
  "wallets",
  "ton-connect",
  "telegram-mini-apps",
  "payments",
  "messages",
  "ship",
  "from-ethereum",
  "apis-rpcs",
  "explorers",
  "contracts",
  "indexing",
  "jettons",
  "security"
] as const;

export type SkillSlug = (typeof SKILL_SLUGS)[number];

export const CORE_SKILLS = [
  "wallets",
  "ton-connect",
  "telegram-mini-apps",
  "payments",
  "messages",
  "from-ethereum",
  "apis-rpcs",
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
