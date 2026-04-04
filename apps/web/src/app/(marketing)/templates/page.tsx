import Link from "next/link";

import { getTemplateReferences } from "@/lib/content";

export const metadata = {
  title: "Templates | TONSkills",
  description: "Templates referenced from shipped skill pages.",
};

export default async function TemplatesPage() {
  const templates = await getTemplateReferences();

  return (
    <main className="page-stack">
      <section className="hero">
        <span className="eyebrow">Template anchors</span>
        <h1>Templates linked from the shipped skills</h1>
        <p>
          This page is intentionally small in this phase. It exists so any `templateRefs` on skill
          pages land on a stable anchor instead of a dead route.
        </p>
      </section>

      <section className="template-grid">
        {templates.map((template) => (
          <article className="template-card" id={template.slug} key={template.slug}>
            <h2>{template.label}</h2>
            <p className="muted">
              Referenced by {template.skills.length} skill{template.skills.length === 1 ? "" : "s"}.
            </p>
            <div className="meta-list">
              <div>
                <strong>Template slug</strong>
                <span className="muted">{template.slug}</span>
              </div>
              <div>
                <strong>Linked skills</strong>
                <div className="inline-list">
                  {template.skills.map((skill) => (
                    <Link href={skill.route} key={skill.slug}>
                      {skill.title}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
