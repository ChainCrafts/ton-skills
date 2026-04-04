export const AUDIENCES = [
  "builders",
  "protocol-teams",
  "ai-agents",
  "technical-reviewers",
  "product-engineers",
] as const;

export type Audience = (typeof AUDIENCES)[number];
