import Link from "next/link";

import type { GeneratedSkill } from "@tonskills/content-engine";

import { formatTemplateLabel } from "@/lib/content";

export function SkillCard({ skill }: { skill: GeneratedSkill }) {
  return (
    <article className="skill-card">
      <div className="meta-row">
        <span className="pill">{skill.difficulty}</span>
        <span className="pill">{skill.audiences.length} audience{skill.audiences.length === 1 ? "" : "s"}</span>
      </div>
      <h2>
        <Link href={skill.route}>{skill.title}</Link>
      </h2>
      <p className="muted">{skill.summary}</p>
      <div className="pill-row" style={{ marginTop: "0.9rem" }}>
        {skill.tags.map((tag) => (
          <span className="pill" key={tag}>
            {tag}
          </span>
        ))}
      </div>
      <div className="meta-list" style={{ marginTop: "1rem" }}>
        <div>
          <strong>Prerequisites</strong>
          <div className="inline-list">
            {skill.prerequisites.length > 0 ? (
              skill.prerequisites.map((prerequisite) => (
                <Link href={`/skill/${prerequisite}`} key={prerequisite}>
                  {prerequisite}
                </Link>
              ))
            ) : (
              <span className="muted">None</span>
            )}
          </div>
        </div>
        <div>
          <strong>Checklist</strong>
          <span className="muted">{skill.checklist ? "Skill-specific checklist included" : "No skill-local checklist"}</span>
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
              <span className="muted">None linked yet</span>
            )}
          </div>
        </div>
      </div>
      <div className="skill-card-actions">
        <Link className="button-link-secondary" href={skill.route}>
          Open skill page
        </Link>
        <Link className="button-link-secondary" href={`${skill.route}/SKILL.md`}>
          Raw SKILL.md
        </Link>
      </div>
    </article>
  );
}
