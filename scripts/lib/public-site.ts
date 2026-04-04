import { readFile } from "node:fs/promises";
import { join } from "node:path";

import {
  getRepoPaths,
  type GeneratedChecklist,
  type GeneratedCompare,
  type GeneratedGlossaryEntry,
  type GeneratedRecipe,
  type GeneratedSkill,
  type RepoPaths,
} from "@tonskills/content-engine";
import { buildSearchDocuments, type SearchDocument } from "@tonskills/search";

interface RouteableCollections {
  skills: GeneratedSkill[];
  recipes: GeneratedRecipe[];
  checklists: GeneratedChecklist[];
  compare: GeneratedCompare[];
  glossary: GeneratedGlossaryEntry[];
}

export interface PublicRouteEntry {
  route: string;
  title: string;
  summary: string;
}

export interface PublicSiteManifest {
  description: string;
  topCollections: string[];
  discoveryRoutes: PublicRouteEntry[];
  contentRoutes: PublicRouteEntry[];
  rawSkillRoutes: PublicRouteEntry[];
  rootSkillRoute: PublicRouteEntry;
  searchDocuments: SearchDocument[];
}

const SITE_DESCRIPTION =
  "Human-readable skill pages and raw SKILL.md endpoints for TON builders and agents.";

async function readGeneratedJson<T>(repoPaths: RepoPaths, filename: string): Promise<T> {
  const file = await readFile(join(repoPaths.generatedDir, filename), "utf8");
  return JSON.parse(file) as T;
}

export async function loadGeneratedCollections(
  repoPaths: RepoPaths = getRepoPaths(),
): Promise<RouteableCollections> {
  const [skills, recipes, checklists, compare, glossary] = await Promise.all([
    readGeneratedJson<GeneratedSkill[]>(repoPaths, "skills.json"),
    readGeneratedJson<GeneratedRecipe[]>(repoPaths, "recipes.json"),
    readGeneratedJson<GeneratedChecklist[]>(repoPaths, "checklists.json"),
    readGeneratedJson<GeneratedCompare[]>(repoPaths, "compare.json"),
    readGeneratedJson<GeneratedGlossaryEntry[]>(repoPaths, "glossary.json"),
  ]);

  return { skills, recipes, checklists, compare, glossary };
}

export async function buildPublicSiteManifest(
  repoPaths: RepoPaths = getRepoPaths(),
): Promise<PublicSiteManifest> {
  const collections = await loadGeneratedCollections(repoPaths);
  const searchDocuments = buildSearchDocuments(collections);
  const contentRoutes = searchDocuments
    .map((document) => ({
      route: document.route,
      title: document.title,
      summary: document.summary,
    }))
    .sort((left, right) => left.title.localeCompare(right.title));
  const rawSkillRoutes = collections.skills
    .map((skill) => ({
      route: `/skill/${skill.slug}/SKILL.md`,
      title: `${skill.title} SKILL.md`,
      summary: `Raw SKILL.md endpoint for ${skill.title}.`,
    }))
    .sort((left, right) => left.title.localeCompare(right.title));
  const rootSkillRoute = {
    route: "/SKILL.md",
    title: "Root SKILL.md",
    summary: "Root routing contract for TONSkills agents and routers.",
  };

  return {
    description: SITE_DESCRIPTION,
    topCollections: ["skills", "recipes", "checklists", "compare", "glossary"],
    discoveryRoutes: [
      { route: "/", title: "Home", summary: SITE_DESCRIPTION },
      {
        route: "/search",
        title: "Search",
        summary: "Static lexical search across skills, recipes, checklists, compare pages, and glossary entries.",
      },
      {
        route: "/skill",
        title: "Skills",
        summary: "Browse the authored TON skills and their raw SKILL.md endpoints.",
      },
      {
        route: "/glossary",
        title: "Glossary",
        summary: "TON terms referenced by the shipped skills.",
      },
      {
        route: "/templates",
        title: "Templates",
        summary: "Templates linked from the shipped skills.",
      },
      rootSkillRoute,
    ],
    contentRoutes,
    rawSkillRoutes,
    rootSkillRoute,
    searchDocuments,
  };
}
