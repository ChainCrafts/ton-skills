import Link from "next/link";
import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { MarkdownProse } from "@/components/mdx/markdown-prose";
import {
  formatTemplateLabel,
  getRelatedLinks,
  getRelatedSectionTitle,
  getSkill,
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
  const skills = await getSkills();
  return skills.map((skill) => ({ slug: skill.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const skill = await getSkill(params.slug);
  if (!skill) {
    return {
      title: "Skill not found | TONSkills",
    };
  }

  return {
    title: `${skill.title} | TONSkills`,
    description: skill.summary,
  };
}

export default async function SkillDetailPage({ params }: { params: { slug: string } }) {
  const [skill, skills] = await Promise.all([getSkill(params.slug), getSkills()]);
  if (!skill) {
    notFound();
  }

  const relatedLinks = await getRelatedLinks(skill.related);
  const groupedRelatedLinks = groupByKind(relatedLinks);
  const prerequisiteSkills = skills.filter((candidate) => skill.prerequisites.includes(candidate.slug));

  return (
    <main className="page-stack">
      <section className="hero">
        <span className="eyebrow">Skill page</span>
        <h1>{skill.title}</h1>
        <p>{skill.summary}</p>
        <div className="hero-actions">
          <Link className="button-link" href={`${skill.route}/SKILL.md`}>
            Raw SKILL.md
          </Link>
          <Link className="button-link-secondary" href="/skill">
            Back to skill index
          </Link>
        </div>
      </section>

      <section className="skill-layout">
        <div className="page-stack">
          <MarkdownProse source={skill.index.source} />
          {skill.checklist ? (
            <section className="page-stack">
              <h2 className="section-heading">Skill checklist</h2>
              <MarkdownProse source={skill.checklist.source} />
            </section>
          ) : null}
        </div>

        <aside className="meta-grid">
          <section className="meta-card">
            <h2>Metadata</h2>
            <div className="meta-list">
              <div>
                <strong>Difficulty</strong>
                <span className="muted">{skill.difficulty}</span>
              </div>
              <div>
                <strong>Audiences</strong>
                <div className="pill-row">
                  {skill.audiences.map((audience) => (
                    <span className="pill" key={audience}>
                      {audience}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <strong>Tags</strong>
                <div className="pill-row">
                  {skill.tags.map((tag) => (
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
                    prerequisiteSkills.map((prerequisite) => (
                      <Link href={prerequisite.route} key={prerequisite.slug}>
                        {prerequisite.title}
                      </Link>
                    ))
                  ) : (
                    <span className="muted">None</span>
                  )}
                </div>
              </div>
              <div>
                <strong>Templates</strong>
                <div className="inline-list">
                  {skill.templateRefs && skill.templateRefs.length > 0 ? (
                    skill.templateRefs.map((templateRef) => (
                      <Link href={`/templates#${templateRef}`} key={templateRef}>
                        {formatTemplateLabel(templateRef)}
                      </Link>
                    ))
                  ) : (
                    <span className="muted">No linked template yet</span>
                  )}
                </div>
              </div>
              <div>
                <strong>Raw endpoint</strong>
                <div className="inline-list">
                  <Link href={`${skill.route}/SKILL.md`}>{`${skill.route}/SKILL.md`}</Link>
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
