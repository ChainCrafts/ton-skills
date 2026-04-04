import Link from "next/link";
import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { MarkdownProse } from "@/components/mdx/markdown-prose";
import {
  filterSkillsBySlugs,
  getCompareEntries,
  getCompareEntry,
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
  const compareEntries = await getCompareEntries();
  return compareEntries.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const entry = await getCompareEntry(params.slug);
  if (!entry) {
    return {
      title: "Comparison not found | TONSkills",
    };
  }

  return {
    title: `${entry.title} | TONSkills`,
    description: entry.summary,
  };
}

export default async function CompareDetailPage({ params }: { params: { slug: string } }) {
  const [entry, skills] = await Promise.all([getCompareEntry(params.slug), getSkills()]);
  if (!entry) {
    notFound();
  }

  const relatedLinks = await getRelatedLinks(entry.related);
  const groupedRelatedLinks = groupByKind(relatedLinks);
  const supportingSkills = filterSkillsBySlugs(skills, entry.skills);
  const prerequisiteSkills = filterSkillsBySlugs(skills, entry.prerequisites);

  return (
    <main className="page-stack">
      <section className="hero">
        <span className="eyebrow">Compare</span>
        <h1>{entry.title}</h1>
        <p>{entry.summary}</p>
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
          <MarkdownProse source={entry.index.source} />
        </div>

        <aside className="meta-grid">
          <section className="meta-card">
            <h2>Metadata</h2>
            <div className="meta-list">
              <div>
                <strong>Subjects</strong>
                <div className="pill-row">
                  {entry.subjects.map((subject) => (
                    <span className="pill" key={subject}>
                      {subject}
                    </span>
                  ))}
                </div>
              </div>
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
                <span className="muted">{entry.difficulty}</span>
              </div>
              <div>
                <strong>Audiences</strong>
                <div className="pill-row">
                  {entry.audiences.map((audience) => (
                    <span className="pill" key={audience}>
                      {audience}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <strong>Tags</strong>
                <div className="pill-row">
                  {entry.tags.map((tag) => (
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
