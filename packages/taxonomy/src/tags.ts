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

if (new Set(CONTENT_TAGS).size !== CONTENT_TAGS.length) {
  throw new Error("CONTENT_TAGS must not contain duplicates.");
}
