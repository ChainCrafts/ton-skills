import Link from "next/link";
import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { MarkdownProse } from "@/components/mdx/markdown-prose";
import {
  filterSkillsBySlugs,
  getRecipe,
  getRecipes,
  getRelatedLinks,
  getRelatedSectionTitle,
  getSkills,
  type RelatedKind,
} from "@/lib/content";

export const dynamicParams = false;

function groupByKind<T extends { kind: string }>(items: T[]) {
  return items.reduce<Record<string, T[]>>((groups, item) => {
    const existing = groups[item.kind] ?? [];
    existing.push(item);
    groups[item.kind] = existing;
    return groups;
  }, {});
}

export async function generateStaticParams() {
  const recipes = await getRecipes();
  return recipes.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const recipe = await getRecipe(params.slug);
  if (!recipe) {
    return {
      title: "Recipe not found | TONSkills",
    };
  }

  return {
    title: `${recipe.title} | TONSkills`,
    description: recipe.summary,
  };
}

export default async function RecipeDetailPage({ params }: { params: { slug: string } }) {
  const [recipe, skills] = await Promise.all([getRecipe(params.slug), getSkills()]);
  if (!recipe) {
    notFound();
  }

  const relatedLinks = await getRelatedLinks(recipe.related);
  const groupedRelatedLinks = groupByKind(relatedLinks);
  const supportingSkills = filterSkillsBySlugs(skills, recipe.skills);
  const prerequisiteSkills = filterSkillsBySlugs(skills, recipe.prerequisites);

  return (
    <main className="page-stack">
      <section className="hero">
        <span className="eyebrow">Recipe</span>
        <h1>{recipe.title}</h1>
        <p>{recipe.summary}</p>
        <div className="hero-actions">
          <Link className="button-link" href="/skill">
            Browse skills
          </Link>
          <Link className="button-link-secondary" href="/glossary">
            Open glossary
          </Link>
        </div>
      </section>

      <section className="skill-layout">
        <div className="page-stack">
          <MarkdownProse source={recipe.index.source} />
        </div>

        <aside className="meta-grid">
          <section className="meta-card">
            <h2>Metadata</h2>
            <div className="meta-list">
              <div>
                <strong>Skills</strong>
                <div className="inline-list">
                  {supportingSkills.map((skill) => (
                    <Link href={skill.route} key={skill.slug}>
                      {skill.title}
                    </Link>
                  ))}
                </div>
              </div>
              <div>
                <strong>Difficulty</strong>
                <span className="muted">{recipe.difficulty}</span>
              </div>
              <div>
                <strong>Audiences</strong>
                <div className="pill-row">
                  {recipe.audiences.map((audience) => (
                    <span className="pill" key={audience}>
                      {audience}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <strong>Tags</strong>
                <div className="pill-row">
                  {recipe.tags.map((tag) => (
                    <span className="pill" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <strong>Prerequisites</strong>
                <div className="inline-list">
                  {prerequisiteSkills.length > 0 ? (
                    prerequisiteSkills.map((skill) => (
                      <Link href={skill.route} key={skill.slug}>
                        {skill.title}
                      </Link>
                    ))
                  ) : (
                    <span className="muted">None</span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {Object.entries(groupedRelatedLinks).map(([kind, links]) => (
            <section className="meta-card" key={kind}>
              <h2>{getRelatedSectionTitle(kind as RelatedKind)}</h2>
              <div className="meta-list">
                {links.map((link) => (
                  <div className="link-section" key={link.ref}>
                    <strong>{link.title}</strong>
                    <p className="muted">{link.summary}</p>
                    <Link href={link.href}>{link.href}</Link>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </aside>
      </section>
    </main>
  );
}
