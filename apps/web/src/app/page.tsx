import Link from "next/link";

import { SkillCard } from "@/components/skill/skill-card";
import { getSkills } from "@/lib/content";

export default async function HomePage() {
  const skills = await getSkills();

  return (
    <main className="page-stack">
      <section className="hero">
        <span className="eyebrow">Core product surface</span>
        <h1>Read the skill. Fetch the exact skill source.</h1>
        <p>
          TONSkills ships each authored skill twice on purpose: a readable page for humans and a
          raw `SKILL.md` endpoint for agents and automation. The page explains the why. The raw
          route serves the exact source markdown that the repo stores.
        </p>
        <div className="hero-actions">
          <Link className="button-link" href="/skill">
            Browse skill pages
          </Link>
          <Link className="button-link-secondary" href="/SKILL.md">
            Open root SKILL.md
          </Link>
        </div>
      </section>

      <section className="panel">
        <h2 className="section-heading">Surface contract</h2>
        <div className="section-grid">
          <div className="meta-card">
            <strong>Human route</strong>
            <p className="muted">
              `/skill/&lt;slug&gt;` renders the explanatory `index.mdx` content with metadata,
              prerequisites, related links, templates, and checklist context.
            </p>
          </div>
          <div className="meta-card">
            <strong>Machine route</strong>
            <p className="muted">
              `/skill/&lt;slug&gt;/SKILL.md` returns the exact raw markdown source from
              `content/skills/&lt;slug&gt;/SKILL.md`.
            </p>
          </div>
          <div className="meta-card">
            <strong>Root route</strong>
            <p className="muted">
              `/SKILL.md` exposes the root routing contract from `content/root/SKILL.md`.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="section-heading">Authored skills</h2>
        <div className="skill-grid">
          {skills.map((skill) => (
            <SkillCard key={skill.slug} skill={skill} />
          ))}
        </div>
      </section>
    </main>
  );
}
