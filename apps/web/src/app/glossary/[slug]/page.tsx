import Link from "next/link";
import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { MarkdownProse } from "@/components/mdx/markdown-prose";
import {
  filterSkillsBySlugs,
  getGlossaryEntries,
  getGlossaryEntry,
  getRelatedLinks,
  getRelatedSectionTitle,
  getSkills,
  type RelatedKind,
} from "@/lib/content";

export const dynamicParams = false;

export async function generateStaticParams() {
  const glossaryEntries = await getGlossaryEntries();
  return glossaryEntries.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const entry = await getGlossaryEntry(params.slug);
  if (!entry) {
    return {
      title: "Glossary entry not found | TONSkills",
    };
  }

  return {
    title: `${entry.term} | TONSkills`,
    description: entry.summary,
  };
}

export default async function GlossaryDetailPage({ params }: { params: { slug: string } }) {
  const [entry, skills] = await Promise.all([getGlossaryEntry(params.slug), getSkills()]);
  if (!entry) {
    notFound();
  }

  const relatedLinks = await getRelatedLinks(entry.related);
  const groupedRelatedLinks = relatedLinks.reduce<Record<string, typeof relatedLinks>>(
    (groups, link) => {
      const existing = groups[link.kind] ?? [];
      existing.push(link);
      groups[link.kind] = existing;
      return groups;
    },
    {},
  );
  const supportingSkills = filterSkillsBySlugs(skills, entry.skills);

  return (
    <main className="page-stack">
      <section className="hero">
        <span className="eyebrow">Glossary</span>
        <h1>{entry.term}</h1>
        <p>{entry.summary}</p>
      </section>
      <section className="skill-layout">
        <MarkdownProse source={entry.body.source} />
        <aside className="meta-grid">
          <section className="meta-card">
            <h2>Entry metadata</h2>
            <div className="meta-list">
              <div>
                <strong>Skills</strong>
                <div className="inline-list">
                  {supportingSkills.length > 0 ? (
                    supportingSkills.map((skill) => <Link href={skill.route} key={skill.slug}>{skill.title}</Link>)
                  ) : (
                    <span className="muted">None</span>
                  )}
                </div>
              </div>
              <div>
                <strong>Aliases</strong>
                <div className="inline-list">
                  {entry.aliases.length > 0 ? (
                    entry.aliases.map((alias) => <span className="pill" key={alias}>{alias}</span>)
                  ) : (
                    <span className="muted">None</span>
                  )}
                </div>
              </div>
              <div>
                <strong>Tags</strong>
                <div className="inline-list">
                  {entry.tags.length > 0 ? (
                    entry.tags.map((tag) => <span className="pill" key={tag}>{tag}</span>)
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
