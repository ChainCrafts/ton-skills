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
] as const;

export type CoreSkill = (typeof CORE_SKILLS)[number];
