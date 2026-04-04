export const CONTENT_TAGS = [
  "api",
  "frontend",
  "infra",
  "qa",
  "security",
  "ux",
  "indexing",
  "analytics",
  "contracts",
  "tooling",
] as const;

export type ContentTag = (typeof CONTENT_TAGS)[number];
