export const RELATIONSHIP_TYPES = [
  "prerequisite",
  "related",
  "follow-up",
  "anti-pattern",
  "adjacent",
] as const;

export type RelationshipType = (typeof RELATIONSHIP_TYPES)[number];
