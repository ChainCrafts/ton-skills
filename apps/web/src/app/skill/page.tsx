import Link from "next/link";

import { SkillCard } from "@/components/skill/skill-card";
import { getSkills } from "@/lib/content";

export const metadata = {
  title: "Skills | TONSkills",
  description: "Browse the authored TON skills and their raw SKILL.md endpoints.",
};

export default async function SkillIndexPage() {
  const skills = await getSkills();

  return (
    <main className="page-stack">
      <section className="hero">
        <span className="eyebrow">Skill router</span>
        <h1>One route for people. One route for exact source markdown.</h1>
        <p>
          Every shipped skill has a human-facing page at `/skill/&lt;slug&gt;` and a raw endpoint at
          `/skill/&lt;slug&gt;/SKILL.md`. The page renders `index.mdx`. The raw endpoint serves the
          source `SKILL.md` file without summarization or transformation.
        </p>
        <div className="hero-actions">
          <Link className="button-link" href="/SKILL.md">
            Open root routing document
          </Link>
        </div>
      </section>
      <section>
        <div className="skill-grid">
          {skills.map((skill) => (
            <SkillCard key={skill.slug} skill={skill} />
          ))}
        </div>
      </section>
    </main>
  );
}
