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
        <span className="eyebrow">Template wedge</span>
        <h1>The first shipped starter is now a real repo surface</h1>
        <p>
          `templateRefs` still anchor skill pages, but the first starter now includes repo paths,
          commands, and its proof fixture instead of a dead placeholder.
        </p>
      </section>

      <section className="template-grid">
        {templates.map((template) => (
          <article className="template-card" id={template.slug} key={template.slug}>
            <h2>{template.label}</h2>
            <p className="muted">{template.summary}</p>
            <div className="meta-list">
              <div>
                <strong>Repo path</strong>
                <span className="muted">{template.repoPath}</span>
              </div>
              <div>
                <strong>Key commands</strong>
                <div className="inline-list">
                  {template.keyCommands.map((command) => (
                    <code key={command}>{command}</code>
                  ))}
                </div>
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
              <div>
                <strong>Proof fixture</strong>
                <div className="inline-list">
                  {template.examples.map((example) => (
                    <Link href={`/examples#${example.slug}`} key={example.slug}>
                      {example.label}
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
