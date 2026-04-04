export const SKILL_SLUGS = [
  "messages",
  "payments",
  "ship",
  "telegram-mini-apps",
  "ton-connect",
  "wallets",
] as const;

export type SkillSlug = (typeof SKILL_SLUGS)[number];

export const CORE_SKILLS = [
  "ton-connect",
  "telegram-mini-apps",
  "wallets",
  "payments",
  "messages",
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
