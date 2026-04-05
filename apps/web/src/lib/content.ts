import {
  loadChecklists,
  loadCompare,
  loadGlossary,
  loadRecipes,
  loadSkillBySlug,
  loadSkills,
  readRootDocumentSource,
  readSkillSource,
  type GeneratedChecklist,
  type GeneratedCompare,
  type ContentRef,
  type GeneratedGlossaryEntry,
  type GeneratedRecipe,
  type GeneratedSkill,
} from "@tonskills/content-engine";

import { cache } from "react";

export type RelatedKind = "skill" | "recipe" | "checklist" | "compare" | "glossary";

export interface RelatedLink {
  kind: RelatedKind;
  ref: ContentRef;
  href: string;
  title: string;
  summary: string;
}

export interface TemplateReference {
  slug: string;
  label: string;
  summary: string;
  repoPath: string;
  keyCommands: string[];
  examples: ExampleReference[];
  skills: Pick<GeneratedSkill, "slug" | "title" | "route">[];
}

export interface ExampleReference {
  slug: string;
  label: string;
  summary: string;
  repoPath: string;
  keyCommands: string[];
  templateSlug?: string;
}

type RelatedEntry =
  | GeneratedSkill
  | GeneratedRecipe
  | GeneratedChecklist
  | GeneratedCompare
  | GeneratedGlossaryEntry;

const EXAMPLE_CATALOG: Record<string, Omit<ExampleReference, "slug" | "label">> = {
  "minimal-ton-connect": {
    summary:
      "A browser-only proof fixture that reuses the shared TON helpers without the Telegram runtime layer.",
    repoPath: "examples/minimal-ton-connect",
    keyCommands: ["npm --prefix examples/minimal-ton-connect run build"],
    templateSlug: "tma-next-ton-connect",
  },
  "minimal-transaction-verification": {
    summary:
      "A framework-light demonstration of a frontend polling loop confirming post-signature transaction success using TonAPI.",
    repoPath: "examples/minimal-transaction-verification",
    keyCommands: ["npm --prefix examples/minimal-transaction-verification run verify"],
  },
};

const TEMPLATE_CATALOG: Record<
  string,
  Omit<TemplateReference, "slug" | "label" | "skills" | "examples"> & {
    exampleSlugs: string[];
  }
> = {
  "tma-next-ton-connect": {
    summary:
      "A real Next.js starter that keeps Telegram state, wallet state, and the demo TON Connect action legible.",
    repoPath: "templates/tma-next-ton-connect",
    keyCommands: [
      "pnpm --filter @tonskills/tma-next-ton-connect dev",
      "pnpm --filter @tonskills/tma-next-ton-connect build",
      "npm --prefix templates/tma-next-ton-connect test",
    ],
    exampleSlugs: ["minimal-ton-connect"],
  },
};

function toTitleCase(value: string): string {
  return value
    .split("-")
    .filter((part) => part.length > 0)
    .map((part) => {
      const normalized = part.toLowerCase();

      if (normalized === "tma") {
        return "TMA";
      }

      if (normalized === "ton") {
        return "TON";
      }

      return `${part[0]?.toUpperCase()}${part.slice(1)}`;
    })
    .join(" ");
}

function splitRef(ref: ContentRef): [RelatedKind, string] {
  const [kind, slug] = ref.split(":");
  return [kind as RelatedKind, slug ?? ""];
}

function fallbackHref(kind: RelatedKind, slug: string): string {
  switch (kind) {
    case "skill":
      return `/skill/${slug}`;
    case "recipe":
      return `/recipes/${slug}`;
    case "checklist":
      return `/checklists/${slug}`;
    case "compare":
      return `/compare/${slug}`;
    case "glossary":
      return `/glossary/${slug}`;
  }
}

export function formatTemplateLabel(templateRef: string): string {
  return toTitleCase(templateRef);
}

export function formatExampleLabel(exampleRef: string): string {
  return toTitleCase(exampleRef);
}

export function filterSkillsBySlugs(
  skills: readonly GeneratedSkill[],
  slugs: readonly string[],
): GeneratedSkill[] {
  const wanted = new Set<string>(slugs);
  return skills.filter((skill) => wanted.has(skill.slug));
}

export const getSkills = cache(async () => loadSkills());
export const getRecipes = cache(async () => loadRecipes());
export const getChecklists = cache(async () => loadChecklists());
export const getCompareEntries = cache(async () => loadCompare());

export const getSkill = cache(async (slug: string) => loadSkillBySlug(slug));
export const getRecipe = cache(async (slug: string) => {
  const recipes = await getRecipes();
  return recipes.find((entry) => entry.slug === slug) ?? null;
});
export const getChecklist = cache(async (slug: string) => {
  const checklists = await getChecklists();
  return checklists.find((entry) => entry.slug === slug) ?? null;
});
export const getCompareEntry = cache(async (slug: string) => {
  const compareEntries = await getCompareEntries();
  return compareEntries.find((entry) => entry.slug === slug) ?? null;
});

export const getGlossaryEntries = cache(async () => loadGlossary());

export const getGlossaryEntry = cache(async (slug: string) => {
  const glossaryEntries = await getGlossaryEntries();
  return glossaryEntries.find((entry) => entry.slug === slug) ?? null;
});

export const getRawSkillSource = cache(async (slug: string) => readSkillSource(slug));

export const getRootSkillSource = cache(async () => readRootDocumentSource("SKILL.md"));

export const getExampleReferences = cache(async (): Promise<ExampleReference[]> =>
  Object.entries(EXAMPLE_CATALOG)
    .map(([slug, config]) => ({
      slug,
      label: formatExampleLabel(slug),
      summary: config.summary,
      repoPath: config.repoPath,
      keyCommands: [...config.keyCommands],
      ...(config.templateSlug ? { templateSlug: config.templateSlug } : {}),
    }))
    .sort((left, right) => left.slug.localeCompare(right.slug)),
);

export const getTemplateReferences = cache(async (): Promise<TemplateReference[]> => {
  const skills = await getSkills();
  const examples = await getExampleReferences();
  const exampleMap = new Map(examples.map((example) => [example.slug, example]));
  const map = new Map<string, TemplateReference>();

  for (const skill of skills) {
    for (const templateRef of skill.templateRefs ?? []) {
      const existing = map.get(templateRef);
      if (existing) {
        existing.skills.push({ slug: skill.slug, title: skill.title, route: skill.route });
        continue;
      }

      map.set(templateRef, {
        slug: templateRef,
        label: formatTemplateLabel(templateRef),
        summary:
          TEMPLATE_CATALOG[templateRef]?.summary ??
          "Template surfaced from skill metadata while the discovery catalog catches up.",
        repoPath: TEMPLATE_CATALOG[templateRef]?.repoPath ?? `templates/${templateRef}`,
        keyCommands: [...(TEMPLATE_CATALOG[templateRef]?.keyCommands ?? [])],
        examples: (TEMPLATE_CATALOG[templateRef]?.exampleSlugs ?? [])
          .map((slug) => exampleMap.get(slug))
          .filter((example): example is ExampleReference => example !== undefined),
        skills: [{ slug: skill.slug, title: skill.title, route: skill.route }],
      });
    }
  }

  return [...map.values()].sort((left, right) => left.slug.localeCompare(right.slug));
});

export async function getRelatedLinks(refs: readonly ContentRef[]): Promise<RelatedLink[]> {
  const [skills, recipes, checklists, compareEntries, glossaryEntries] = await Promise.all([
    getSkills(),
    getRecipes(),
    getChecklists(),
    getCompareEntries(),
    getGlossaryEntries(),
  ]);
  const entryMap = new Map<ContentRef, RelatedEntry>(
    [...skills, ...recipes, ...checklists, ...compareEntries, ...glossaryEntries].map((entry) => [
      entry.ref,
      entry,
    ]),
  );

  const relatedLinks = refs.flatMap((ref) => {
    const entry = entryMap.get(ref);
    if (entry) {
      return [
        {
          kind: entry.kind,
          ref,
          href: entry.route,
          title: "term" in entry ? entry.term : entry.title,
          summary: entry.summary,
        },
      ];
    }

    const [kind, slug] = splitRef(ref);
    return [
      {
        kind,
        ref,
        href: fallbackHref(kind, slug),
        title: toTitleCase(slug),
        summary: `${toTitleCase(kind)} surface`,
      },
    ];
  });

  return relatedLinks.sort((left, right) => left.title.localeCompare(right.title));
}

export function getRelatedSectionTitle(kind: RelatedKind): string {
  switch (kind) {
    case "skill":
      return "Related skills";
    case "recipe":
      return "Related recipes";
    case "checklist":
      return "Related checklists";
    case "compare":
      return "Related comparisons";
    case "glossary":
      return "Glossary";
  }
}
