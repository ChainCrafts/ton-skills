import type { GeneratedRouteableContent } from "@tonskills/content-engine";

export type SearchKind = GeneratedRouteableContent["kind"];

export const SEARCH_KIND_LABELS: Record<SearchKind, string> = {
  skill: "Skill",
  recipe: "Recipe",
  checklist: "Checklist",
  compare: "Compare",
  glossary: "Glossary",
};

export function getSearchKindLabel(kind: SearchKind): string {
  return SEARCH_KIND_LABELS[kind];
}
